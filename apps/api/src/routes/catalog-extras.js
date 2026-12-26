import { z } from "zod";
import { withTransaction, writeAuditLog } from "../db/database.js";
import { BUNDLED_TIERS, CUSTOM_SERVICES, SAAS_MODULES } from "../shared/catalog.js";
import { toCsv, uid } from "../utils/security.js";
import { requirePlatformAdmin } from "../utils/subscriptionBilling.js";

const bulkSchema = z.object({
  action: z.enum(["activate", "pause", "delete", "restore"]),
  itemIds: z.array(z.string().trim().min(1).max(120)).min(1).max(100)
});

const promoCreateSchema = z.object({
  code: z.string().trim().min(2).max(40).regex(/^[A-Za-z0-9_-]+$/, "Code must be letters, numbers, dashes or underscores"),
  description: z.string().trim().max(240).optional().default(""),
  discountType: z.enum(["percent", "fixed"]),
  discountValue: z.number().int().min(1).max(10_000_000),
  appliesToTier: z.enum(["All", "Starter", "Growth", "Professional", "Enterprise"]).default("All"),
  maxUses: z.number().int().min(1).max(1_000_000).nullable().optional(),
  validUntil: z.string().nullable().optional(),
  isActive: z.boolean().optional().default(true)
});

const promoPatchSchema = z.object({
  isActive: z.boolean().optional(),
  description: z.string().trim().max(240).optional(),
  maxUses: z.number().int().min(1).max(1_000_000).nullable().optional(),
  validUntil: z.string().nullable().optional()
});

const promoValidateSchema = z.object({
  code: z.string().trim().min(1).max(40),
  planTier: z.string().trim().max(40).optional().default("All"),
  amountMinor: z.number().int().min(0).max(100_000_000)
});

function inferBuiltinKind(itemId) {
  if (String(itemId).startsWith("bundle_")) return "bundle";
  if (SAAS_MODULES.some((m) => m.id === itemId)) return "saas";
  return "custom";
}

export function registerCatalogExtrasRoutes(app, db) {
  // ---------- RESTORE SOFT-DELETED CATALOG ITEM ----------
  app.post("/api/admin/catalog/:itemId/restore", { preHandler: requirePlatformAdmin }, async (req, reply) => {
    const itemId = String(req.params.itemId || "").trim();
    const now = new Date().toISOString();

    await withTransaction(db, async (tx) => {
      const customRow = await tx.prepare("SELECT id FROM catalog_items WHERE id = ?").get(itemId);
      if (customRow) {
        await tx.prepare("UPDATE catalog_items SET is_deleted = 0, is_active = 1, updated_at = ? WHERE id = ?").run(now, itemId);
      } else {
        const existing = await tx.prepare("SELECT item_id FROM platform_catalog_overrides WHERE item_id = ?").get(itemId);
        if (existing) {
          await tx.prepare("UPDATE platform_catalog_overrides SET is_deleted = 0, is_active = 1, updated_at = ? WHERE item_id = ?").run(now, itemId);
        }
      }
      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "admin.catalog_restored",
        entityType: "catalog_item",
        entityId: itemId,
        after: { isDeleted: false, isActive: true }
      });
    });

    return reply.send({ ok: true, itemId, isDeleted: false, isActive: true });
  });

  // ---------- BULK CATALOG ACTIONS (ACTIVATE / PAUSE / DELETE / RESTORE) ----------
  app.post("/api/admin/catalog/bulk", { preHandler: requirePlatformAdmin }, async (req, reply) => {
    const parsed = bulkSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return reply.code(400).send({ error: "Select at least one item and a valid action." });
    }
    const { action, itemIds } = parsed.data;
    const now = new Date().toISOString();

    await withTransaction(db, async (tx) => {
      for (const itemId of itemIds) {
        const customRow = await tx.prepare("SELECT id FROM catalog_items WHERE id = ?").get(itemId);
        if (customRow) {
          if (action === "activate") {
            await tx.prepare("UPDATE catalog_items SET is_active = 1, updated_at = ? WHERE id = ?").run(now, itemId);
          } else if (action === "pause") {
            await tx.prepare("UPDATE catalog_items SET is_active = 0, updated_at = ? WHERE id = ?").run(now, itemId);
          } else if (action === "delete") {
            await tx.prepare("UPDATE catalog_items SET is_deleted = 1, is_active = 0, updated_at = ? WHERE id = ?").run(now, itemId);
          } else if (action === "restore") {
            await tx.prepare("UPDATE catalog_items SET is_deleted = 0, is_active = 1, updated_at = ? WHERE id = ?").run(now, itemId);
          }
        } else {
          const existing = await tx.prepare("SELECT item_id FROM platform_catalog_overrides WHERE item_id = ?").get(itemId);
          const nextActive = action === "activate" || action === "restore" ? 1 : 0;
          const nextDeleted = action === "delete" ? 1 : action === "restore" ? 0 : null;
          if (existing) {
            if (nextDeleted === null) {
              await tx.prepare("UPDATE platform_catalog_overrides SET is_active = ?, updated_at = ? WHERE item_id = ?").run(nextActive, now, itemId);
            } else {
              await tx.prepare("UPDATE platform_catalog_overrides SET is_active = ?, is_deleted = ?, updated_at = ? WHERE item_id = ?").run(nextActive, nextDeleted, now, itemId);
            }
          } else {
            await tx.prepare(`
              INSERT INTO platform_catalog_overrides (item_id, item_kind, price_minor, is_active, is_deleted, admin_note, updated_at)
              VALUES (?, ?, NULL, ?, ?, ?, ?)
            `).run(itemId, inferBuiltinKind(itemId), nextActive, nextDeleted ?? 0, `Bulk ${action}`, now);
          }
        }
      }

      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: `admin.catalog_bulk_${action}`,
        entityType: "catalog",
        entityId: "bulk",
        after: { action, count: itemIds.length, itemIds }
      });
    });

    return reply.send({ ok: true, action, updatedCount: itemIds.length });
  });

  // ---------- FORMULA-SAFE CATALOG CSV EXPORT ----------
  app.get("/api/admin/catalog/export.csv", { preHandler: requirePlatformAdmin }, async (_req, reply) => {
    const [overrides, customRows] = await Promise.all([
      db.prepare("SELECT * FROM platform_catalog_overrides").all(),
      db.prepare("SELECT * FROM catalog_items WHERE is_deleted = 0 ORDER BY created_at DESC").all()
    ]);
    const ovMap = new Map(overrides.map((o) => [o.item_id, o]));
    const rows = [];

    for (const b of BUNDLED_TIERS) {
      const ov = ovMap.get(`bundle_${b.id}`);
      if (ov && Number(ov.is_deleted) === 1) continue;
      rows.push([`bundle_${b.id}`, "bundle", "bundles", ov?.name || `${b.name} Bundle`, ov?.price_minor ?? b.monthlyMinorBDT, ov ? (ov.is_active ? "Active" : "Paused") : "Active", "Built-in"]);
    }
    for (const m of SAAS_MODULES) {
      const ov = ovMap.get(m.id);
      if (ov && Number(ov.is_deleted) === 1) continue;
      rows.push([m.id, "saas", ov?.category || m.cat, ov?.name || m.name, ov?.price_minor ?? m.priceBDT, ov ? (ov.is_active ? "Active" : "Paused") : "Active", "Built-in"]);
    }
    for (const c of CUSTOM_SERVICES) {
      const ov = ovMap.get(c.id);
      if (ov && Number(ov.is_deleted) === 1) continue;
      rows.push([c.id, "custom", ov?.category || c.cat, ov?.name || c.name, ov?.price_label || c.price, ov ? (ov.is_active ? "Active" : "Paused") : "Active", "Built-in"]);
    }
    for (const r of customRows) {
      rows.push([r.id, r.item_kind, r.category, r.name, r.price_minor ?? r.price_label, r.is_active ? "Active" : "Paused", "Custom"]);
    }

    const csv = toCsv([["ID", "Type", "Category", "Name", "Price", "Status", "Source"], ...rows]);
    reply.header("Content-Type", "text/csv; charset=utf-8");
    reply.header("Content-Disposition", 'attachment; filename="ninecube-service-catalog.csv"');
    return csv;
  });

  // ---------- PROMO / COUPON & DISCOUNT RULES ----------
  app.get("/api/admin/promos", { preHandler: requirePlatformAdmin }, async () => {
    const rows = await db.prepare("SELECT * FROM promo_codes ORDER BY created_at DESC").all();
    return { promos: rows };
  });

  app.post("/api/admin/promos", { preHandler: requirePlatformAdmin }, async (req, reply) => {
    const parsed = promoCreateSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid promo code input", issues: parsed.error.flatten() });
    }
    const { code, description, discountType, discountValue, appliesToTier, maxUses, validUntil, isActive } = parsed.data;
    if (discountType === "percent" && discountValue > 100) {
      return reply.code(400).send({ error: "Percentage discount cannot exceed 100%." });
    }
    const normalizedCode = code.toUpperCase();
    const existing = await db.prepare("SELECT id FROM promo_codes WHERE code = ?").get(normalizedCode);
    if (existing) {
      return reply.code(409).send({ error: `Promo code '${normalizedCode}' already exists.` });
    }
    const id = uid("prm");
    const now = new Date().toISOString();

    await withTransaction(db, async (tx) => {
      await tx.prepare(`
        INSERT INTO promo_codes (
          id, code, description, discount_type, discount_value, applies_to_tier,
          max_uses, used_count, valid_until, is_active, created_at, updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)
      `).run(id, normalizedCode, description, discountType, discountValue, appliesToTier, maxUses ?? null, validUntil || null, isActive ? 1 : 0, now, now);

      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "admin.promo_created",
        entityType: "promo_code",
        entityId: id,
        after: { code: normalizedCode, discountType, discountValue, appliesToTier }
      });
    });

    return reply.code(201).send(await db.prepare("SELECT * FROM promo_codes WHERE id = ?").get(id));
  });

  app.patch("/api/admin/promos/:id", { preHandler: requirePlatformAdmin }, async (req, reply) => {
    const parsed = promoPatchSchema.safeParse(req.body || {});
    if (!parsed.success) return reply.code(400).send({ error: "Invalid promo update" });
    const existing = await db.prepare("SELECT * FROM promo_codes WHERE id = ?").get(req.params.id);
    if (!existing) return reply.code(404).send({ error: "Promo code not found." });

    const nextActive = parsed.data.isActive !== undefined ? (parsed.data.isActive ? 1 : 0) : existing.is_active;
    const nextDesc = parsed.data.description !== undefined ? parsed.data.description : existing.description;
    const nextMax = parsed.data.maxUses !== undefined ? parsed.data.maxUses : existing.max_uses;
    const nextValid = parsed.data.validUntil !== undefined ? parsed.data.validUntil : existing.valid_until;
    const now = new Date().toISOString();

    await db.prepare(`
      UPDATE promo_codes SET is_active = ?, description = ?, max_uses = ?, valid_until = ?, updated_at = ? WHERE id = ?
    `).run(nextActive, nextDesc, nextMax, nextValid, now, existing.id);

    return reply.send(await db.prepare("SELECT * FROM promo_codes WHERE id = ?").get(existing.id));
  });

  app.delete("/api/admin/promos/:id", { preHandler: requirePlatformAdmin }, async (req, reply) => {
    const existing = await db.prepare("SELECT id FROM promo_codes WHERE id = ?").get(req.params.id);
    if (!existing) return reply.code(404).send({ error: "Promo code not found." });
    await db.prepare("DELETE FROM promo_codes WHERE id = ?").run(existing.id);
    return reply.send({ ok: true, id: existing.id });
  });

  // Live promo validation helper (calculates exact discount math)
  app.post("/api/promos/validate", async (req, reply) => {
    const parsed = promoValidateSchema.safeParse(req.body || {});
    if (!parsed.success) return reply.code(400).send({ error: "Invalid promo validation request." });

    const code = parsed.data.code.toUpperCase();
    const promo = await db.prepare("SELECT * FROM promo_codes WHERE code = ?").get(code);
    if (!promo || !promo.is_active) {
      return reply.code(404).send({ valid: false, error: "Promo code not found or inactive." });
    }
    if (promo.valid_until && Date.parse(promo.valid_until) < Date.now()) {
      return reply.code(400).send({ valid: false, error: "Promo code has expired." });
    }
    if (promo.max_uses !== null && Number(promo.used_count) >= Number(promo.max_uses)) {
      return reply.code(400).send({ valid: false, error: "Promo code usage limit reached." });
    }
    if (promo.applies_to_tier !== "All" && parsed.data.planTier !== "All" && promo.applies_to_tier !== parsed.data.planTier) {
      return reply.code(400).send({ valid: false, error: `Promo code applies only to ${promo.applies_to_tier} plan.` });
    }

    const amountMinor = Number(parsed.data.amountMinor || 0);
    const discountMinor = promo.discount_type === "percent"
      ? Math.round((amountMinor * Number(promo.discount_value)) / 100)
      : Math.min(amountMinor, Number(promo.discount_value));

    return reply.send({
      valid: true,
      code: promo.code,
      discountType: promo.discount_type,
      discountValue: Number(promo.discount_value),
      discountMinor,
      finalAmountMinor: Math.max(0, amountMinor - discountMinor)
    });
  });
}
