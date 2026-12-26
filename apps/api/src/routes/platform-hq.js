import { z } from "zod";
import { withTransaction, writeAuditLog } from "../db/database.js";
import { BUNDLED_TIERS, CUSTOM_SERVICES, SAAS_MODULES } from "../shared/catalog.js";
import { uid } from "../utils/security.js";
import { requirePlatformAdmin } from "../utils/subscriptionBilling.js";

const catalogCreateSchema = z.object({
  itemKind: z.enum(["bundle", "saas", "custom"]),
  category: z.string().trim().min(2).max(40).default("grow"),
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(600).optional().default(""),
  modelLabel: z.string().trim().max(60).optional().default(""),
  priceMinor: z.number().int().min(0).max(50_000_000).nullable().optional(),
  priceLabel: z.string().trim().max(80).optional().default(""),
  features: z.array(z.string().trim().min(1).max(160)).max(20).optional().default([]),
  isActive: z.boolean().optional().default(true)
});

const catalogPatchSchema = z.object({
  itemKind: z.enum(["bundle", "saas", "custom"]).optional(),
  category: z.string().trim().min(2).max(40).optional(),
  name: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(600).optional(),
  priceMinor: z.number().int().min(0).max(50_000_000).nullable().optional(),
  priceLabel: z.string().trim().max(80).nullable().optional(),
  features: z.array(z.string().trim().min(1).max(160)).max(20).optional(),
  isActive: z.boolean().optional(),
  adminNote: z.string().max(400).optional()
});

const ticketPatchSchema = z.object({
  status: z.enum(["Open", "In Progress", "Resolved"]).optional(),
  priority: z.enum(["Low", "Normal", "High", "Urgent"]).optional(),
  category: z.enum(["Billing", "SEO", "Marketing", "Inventory", "Technical", "General"]).optional(),
  resolutionNote: z.string().max(800).optional()
});

function parseFeatures(raw, fallback = []) {
  if (!raw) return fallback;
  try {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function registerPlatformHqRoutes(app, db, eventBus = null) {
  // ---------- SERVICE CATALOG & CATEGORIES FULL CRUD (Platform Admin only) ----------
  app.get("/api/admin/catalog", { preHandler: requirePlatformAdmin }, async (req) => {
    const includeDeleted = String(req.query?.includeDeleted || "") === "true";
    const [overrides, customRows, subRows, reqRows] = await Promise.all([
      db.prepare("SELECT * FROM platform_catalog_overrides").all(),
      includeDeleted
        ? db.prepare("SELECT * FROM catalog_items ORDER BY created_at DESC").all()
        : db.prepare("SELECT * FROM catalog_items WHERE is_deleted = 0 ORDER BY created_at DESC").all(),
      db.prepare("SELECT solution_id, status, price_minor FROM subscriptions").all(),
      db.prepare("SELECT service_id, status FROM service_requests").all()
    ]);

    const overrideMap = new Map(overrides.map((o) => [o.item_id, o]));

    const subStatsBySolution = new Map();
    for (const s of subRows) {
      const key = String(s.solution_id || "");
      const cur = subStatsBySolution.get(key) || { total: 0, active: 0, mrrMinor: 0 };
      cur.total += 1;
      if (s.status === "Active" || s.status === "Pending payment") {
        cur.active += 1;
        cur.mrrMinor += Number(s.price_minor || 0);
      }
      subStatsBySolution.set(key, cur);
    }

    const reqStatsByService = new Map();
    for (const r of reqRows) {
      const key = String(r.service_id || "");
      const cur = reqStatsByService.get(key) || { total: 0, open: 0 };
      cur.total += 1;
      if (r.status === "Submitted" || r.status === "In review" || r.status === "Quoted") {
        cur.open += 1;
      }
      reqStatsByService.set(key, cur);
    }

    const items = [];

    for (const b of BUNDLED_TIERS) {
      const itemId = `bundle_${b.id}`;
      const ov = overrideMap.get(itemId);
      const isDeleted = Boolean(ov && Number(ov.is_deleted) === 1);
      if (isDeleted && !includeDeleted) continue;
      const st = subStatsBySolution.get(itemId) || { total: 0, active: 0, mrrMinor: 0 };
      items.push({
        id: itemId,
        kind: "bundle",
        isCustom: false,
        isDeleted,
        category: ov?.category || "bundles",
        name: ov?.name || `${b.name} Bundle`,
        description: ov?.description ?? (b.tagline || ""),
        model: "Bundled Tier",
        defaultPriceMinor: Number(b.monthlyMinorBDT || 0),
        priceMinor: ov && ov.price_minor !== null ? Number(ov.price_minor) : Number(b.monthlyMinorBDT || 0),
        priceLabel: ov?.price_label || null,
        features: ov?.features_json ? parseFeatures(ov.features_json, b.includes || []) : (b.includes || []),
        isActive: ov ? Boolean(ov.is_active) : true,
        adminNote: ov?.admin_note || "",
        activeSubscriptions: st.active,
        totalSubscriptions: st.total,
        mrrMinor: st.mrrMinor,
        openRequests: 0,
        totalRequests: 0,
        updatedAt: ov?.updated_at || null
      });
    }

    for (const m of SAAS_MODULES) {
      const ov = overrideMap.get(m.id);
      const isDeleted = Boolean(ov && Number(ov.is_deleted) === 1);
      if (isDeleted && !includeDeleted) continue;
      const st = subStatsBySolution.get(m.id) || { total: 0, active: 0, mrrMinor: 0 };
      const rq = reqStatsByService.get(m.id) || { total: 0, open: 0 };
      items.push({
        id: m.id,
        kind: "saas",
        isCustom: false,
        isDeleted,
        category: ov?.category || m.cat || "other",
        name: ov?.name || m.name,
        description: ov?.description ?? (m.desc || ""),
        model: m.type || "SaaS Module",
        defaultPriceMinor: Number(m.priceBDT || 0),
        priceMinor: ov && ov.price_minor !== null ? Number(ov.price_minor) : Number(m.priceBDT || 0),
        priceLabel: ov?.price_label || null,
        features: ov?.features_json ? parseFeatures(ov.features_json, m.features || []) : (m.features || []),
        isActive: ov ? Boolean(ov.is_active) : true,
        adminNote: ov?.admin_note || "",
        activeSubscriptions: st.active,
        totalSubscriptions: st.total,
        mrrMinor: st.mrrMinor,
        openRequests: rq.open,
        totalRequests: rq.total,
        updatedAt: ov?.updated_at || null
      });
    }

    for (const c of CUSTOM_SERVICES) {
      const ov = overrideMap.get(c.id);
      const isDeleted = Boolean(ov && Number(ov.is_deleted) === 1);
      if (isDeleted && !includeDeleted) continue;
      const rq = reqStatsByService.get(c.id) || { total: 0, open: 0 };
      items.push({
        id: c.id,
        kind: "custom",
        isCustom: false,
        isDeleted,
        category: ov?.category || c.cat || "other",
        name: ov?.name || c.name,
        description: ov?.description ?? (c.desc || ""),
        model: c.model || "Custom Service",
        defaultPriceMinor: null,
        priceMinor: ov && ov.price_minor !== null ? Number(ov.price_minor) : null,
        priceLabel: ov?.price_label || c.price || "Request a quote",
        features: ov?.features_json ? parseFeatures(ov.features_json, c.features || []) : (c.features || []),
        isActive: ov ? Boolean(ov.is_active) : true,
        adminNote: ov?.admin_note || "",
        activeSubscriptions: 0,
        totalSubscriptions: 0,
        mrrMinor: 0,
        openRequests: rq.open,
        totalRequests: rq.total,
        updatedAt: ov?.updated_at || null
      });
    }

    for (const row of customRows) {
      const st = subStatsBySolution.get(row.id) || { total: 0, active: 0, mrrMinor: 0 };
      const rq = reqStatsByService.get(row.id) || { total: 0, open: 0 };
      items.push({
        id: row.id,
        kind: row.item_kind,
        isCustom: true,
        isDeleted: Boolean(Number(row.is_deleted) === 1),
        category: row.category || "grow",
        name: row.name,
        description: row.description || "",
        model: row.model_label || (row.item_kind === "bundle" ? "Bundled Tier" : row.item_kind === "saas" ? "SaaS Module" : "Custom Service"),
        defaultPriceMinor: row.price_minor !== null ? Number(row.price_minor) : null,
        priceMinor: row.price_minor !== null ? Number(row.price_minor) : null,
        priceLabel: row.price_label || (row.price_minor === null ? "Request a quote" : null),
        features: parseFeatures(row.features_json, []),
        isActive: Boolean(row.is_active),
        adminNote: "",
        activeSubscriptions: st.active,
        totalSubscriptions: st.total,
        mrrMinor: st.mrrMinor,
        openRequests: rq.open,
        totalRequests: rq.total,
        updatedAt: row.updated_at || row.created_at
      });
    }

    const catMap = new Map();
    for (const item of items) {
      const cur = catMap.get(item.category) || {
        category: item.category,
        offerings: 0,
        activeOfferings: 0,
        activeSubscriptions: 0,
        mrrMinor: 0,
        openRequests: 0
      };
      cur.offerings += 1;
      if (item.isActive) cur.activeOfferings += 1;
      cur.activeSubscriptions += item.activeSubscriptions;
      cur.mrrMinor += item.mrrMinor;
      cur.openRequests += item.openRequests;
      catMap.set(item.category, cur);
    }

    return {
      summary: {
        totalOfferings: items.length,
        activeOfferings: items.filter((i) => i.isActive).length,
        pausedOfferings: items.filter((i) => !i.isActive).length,
        totalActiveSubscriptions: items.reduce((s, i) => s + i.activeSubscriptions, 0),
        totalCatalogMrrMinor: items.reduce((s, i) => s + i.mrrMinor, 0),
        totalOpenRequests: items.reduce((s, i) => s + i.openRequests, 0)
      },
      categories: Array.from(catMap.values()),
      items
    };
  });

  app.post("/api/admin/catalog", { preHandler: requirePlatformAdmin }, async (req, reply) => {
    const parsed = catalogCreateSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid service catalog payload", issues: parsed.error.flatten() });
    }
    const { itemKind, category, name, description, modelLabel, priceMinor, priceLabel, features, isActive } = parsed.data;
    const prefix = itemKind === "bundle" ? "bundle_custom" : itemKind === "saas" ? "saas" : "svc";
    const id = uid(prefix);
    const now = new Date().toISOString();

    await withTransaction(db, async (tx) => {
      await tx.prepare(`
        INSERT INTO catalog_items (
          id, item_kind, category, name, tagline, description, model_label,
          price_minor, price_label, features_json, is_active, is_deleted, created_at, updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
      `).run(
        id,
        itemKind,
        itemKind === "bundle" ? "bundles" : category,
        name,
        description.slice(0, 140),
        description,
        modelLabel || (itemKind === "bundle" ? "Bundled Tier" : itemKind === "saas" ? "SaaS Module" : "Custom Service"),
        priceMinor ?? null,
        priceLabel || (priceMinor == null ? "Request a quote" : ""),
        JSON.stringify(features || []),
        isActive ? 1 : 0,
        now,
        now
      );

      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "admin.catalog_created",
        entityType: "catalog_item",
        entityId: id,
        after: { itemKind, category, name, priceMinor: priceMinor ?? null, isActive }
      });
    });

    return reply.code(201).send({ ok: true, id, itemKind, name, isActive });
  });

  app.patch("/api/admin/catalog/:itemId", { preHandler: requirePlatformAdmin }, async (req, reply) => {
    const parsed = catalogPatchSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid catalog update payload", issues: parsed.error.flatten() });
    }
    const itemId = String(req.params.itemId || "").trim();
    const now = new Date().toISOString();

    // Check if it's a dynamic custom row in catalog_items first
    const customRow = await db.prepare("SELECT * FROM catalog_items WHERE id = ? AND is_deleted = 0").get(itemId);
    if (customRow) {
      const nextName = parsed.data.name ?? customRow.name;
      const nextCat = parsed.data.category ?? customRow.category;
      const nextDesc = parsed.data.description ?? customRow.description;
      const nextPrice = parsed.data.priceMinor !== undefined ? parsed.data.priceMinor : customRow.price_minor;
      const nextLabel = parsed.data.priceLabel !== undefined ? (parsed.data.priceLabel || "") : customRow.price_label;
      const nextFeatures = parsed.data.features !== undefined ? JSON.stringify(parsed.data.features) : customRow.features_json;
      const nextActive = parsed.data.isActive !== undefined ? (parsed.data.isActive ? 1 : 0) : customRow.is_active;

      await withTransaction(db, async (tx) => {
        await tx.prepare(`
          UPDATE catalog_items
          SET name = ?, category = ?, description = ?, tagline = ?, price_minor = ?, price_label = ?, features_json = ?, is_active = ?, updated_at = ?
          WHERE id = ?
        `).run(nextName, nextCat, nextDesc, nextDesc.slice(0, 140), nextPrice, nextLabel, nextFeatures, nextActive, now, itemId);

        await writeAuditLog(tx, {
          tenantId: req.auth.tenantId,
          actorUserId: req.auth.userId,
          actorRole: req.auth.role,
          action: "admin.catalog_updated",
          entityType: "catalog_item",
          entityId: itemId,
          after: { name: nextName, priceMinor: nextPrice, isActive: Boolean(nextActive) }
        });
      });

      return { ok: true, itemId, name: nextName, priceMinor: nextPrice, isActive: Boolean(nextActive), updatedAt: now };
    }

    // Built-in catalog override
    const existing = await db.prepare("SELECT * FROM platform_catalog_overrides WHERE item_id = ?").get(itemId);
    const inferredKind = parsed.data.itemKind || existing?.item_kind || (itemId.startsWith("bundle_") ? "bundle" : "saas");
    const nextPrice = parsed.data.priceMinor !== undefined ? parsed.data.priceMinor : (existing ? existing.price_minor : null);
    const nextActive = parsed.data.isActive !== undefined ? (parsed.data.isActive ? 1 : 0) : (existing ? existing.is_active : 1);
    const nextNote = parsed.data.adminNote !== undefined ? parsed.data.adminNote : (existing?.admin_note || "");
    const nextName = parsed.data.name !== undefined ? parsed.data.name : (existing?.name || null);
    const nextDesc = parsed.data.description !== undefined ? parsed.data.description : (existing?.description || null);
    const nextCat = parsed.data.category !== undefined ? parsed.data.category : (existing?.category || null);
    const nextLabel = parsed.data.priceLabel !== undefined ? parsed.data.priceLabel : (existing?.price_label || null);
    const nextFeatures = parsed.data.features !== undefined ? JSON.stringify(parsed.data.features) : (existing?.features_json || null);

    await withTransaction(db, async (tx) => {
      if (existing) {
        await tx.prepare(`
          UPDATE platform_catalog_overrides
          SET item_kind = ?, price_minor = ?, is_active = ?, admin_note = ?, name = ?, description = ?, category = ?, price_label = ?, features_json = ?, updated_at = ?
          WHERE item_id = ?
        `).run(inferredKind, nextPrice, nextActive, nextNote, nextName, nextDesc, nextCat, nextLabel, nextFeatures, now, itemId);
      } else {
        await tx.prepare(`
          INSERT INTO platform_catalog_overrides (
            item_id, item_kind, price_minor, is_active, admin_note, name, description, category, price_label, features_json, is_deleted, updated_at
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)
        `).run(itemId, inferredKind, nextPrice, nextActive, nextNote, nextName, nextDesc, nextCat, nextLabel, nextFeatures, now);
      }

      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "admin.catalog_updated",
        entityType: "catalog_item",
        entityId: itemId,
        before: existing ? { priceMinor: existing.price_minor, isActive: Boolean(existing.is_active), adminNote: existing.admin_note } : null,
        after: { priceMinor: nextPrice, isActive: Boolean(nextActive), adminNote: nextNote, name: nextName }
      });
    });

    return {
      ok: true,
      itemId,
      itemKind: inferredKind,
      priceMinor: nextPrice,
      isActive: Boolean(nextActive),
      adminNote: nextNote,
      updatedAt: now
    };
  });

  app.delete("/api/admin/catalog/:itemId", { preHandler: requirePlatformAdmin }, async (req, reply) => {
    const itemId = String(req.params.itemId || "").trim();
    const now = new Date().toISOString();

    const customRow = await db.prepare("SELECT * FROM catalog_items WHERE id = ?").get(itemId);
    await withTransaction(db, async (tx) => {
      if (customRow) {
        await tx.prepare("UPDATE catalog_items SET is_deleted = 1, is_active = 0, updated_at = ? WHERE id = ?").run(now, itemId);
      } else {
        const existing = await tx.prepare("SELECT * FROM platform_catalog_overrides WHERE item_id = ?").get(itemId);
        const inferredKind = itemId.startsWith("bundle_")
          ? "bundle"
          : SAAS_MODULES.some((m) => m.id === itemId)
            ? "saas"
            : "custom";
        if (existing) {
          await tx.prepare("UPDATE platform_catalog_overrides SET is_deleted = 1, is_active = 0, updated_at = ? WHERE item_id = ?").run(now, itemId);
        } else {
          await tx.prepare(`
            INSERT INTO platform_catalog_overrides (item_id, item_kind, price_minor, is_active, is_deleted, admin_note, updated_at)
            VALUES (?, ?, NULL, 0, 1, 'Removed by HQ Admin', ?)
          `).run(itemId, inferredKind, now);
        }
      }

      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "admin.catalog_deleted",
        entityType: "catalog_item",
        entityId: itemId,
        after: { isDeleted: true }
      });
    });

    return reply.send({ ok: true, itemId, deleted: true });
  });

  // ---------- CROSS-TENANT INBOX: LEADS, SERVICE REQUESTS & TICKETS ----------
  app.get("/api/admin/inbox", { preHandler: requirePlatformAdmin }, async () => {
    const [requests, tickets] = await Promise.all([
      db.prepare(`
        SELECT sr.*, t.business_name AS tenant_business_name, t.slug AS tenant_slug
        FROM service_requests sr
        LEFT JOIN tenants t ON t.id = sr.tenant_id
        ORDER BY sr.created_at DESC
        LIMIT 100
      `).all(),
      db.prepare(`
        SELECT tk.*, t.business_name AS tenant_business_name, t.slug AS tenant_slug
        FROM tickets tk
        LEFT JOIN tenants t ON t.id = tk.tenant_id
        ORDER BY tk.created_at DESC
        LIMIT 100
      `).all()
    ]);

    return {
      summary: {
        totalRequests: requests.length,
        openRequests: requests.filter((r) => ["Submitted", "In review", "Quoted"].includes(r.status)).length,
        publicLeads: requests.filter((r) => !r.tenant_id).length,
        totalTickets: tickets.length,
        openTickets: tickets.filter((t) => t.status !== "Resolved").length
      },
      serviceRequests: requests,
      tickets
    };
  });

  app.patch("/api/admin/tickets/:id", { preHandler: requirePlatformAdmin }, async (req, reply) => {
    const parsed = ticketPatchSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid ticket update" });
    }
    const existing = await db.prepare("SELECT * FROM tickets WHERE id = ?").get(req.params.id);
    if (!existing) return reply.code(404).send({ error: "Ticket not found." });

    const nextStatus = parsed.data.status ?? existing.status;
    const nextPriority = parsed.data.priority ?? existing.priority ?? "Normal";
    const nextCategory = parsed.data.category ?? existing.category ?? "General";
    const nextNote = parsed.data.resolutionNote !== undefined ? parsed.data.resolutionNote : (existing.resolution_note || "");
    const resolvedAt = nextStatus === "Resolved" ? (existing.resolved_at || new Date().toISOString()) : null;

    await withTransaction(db, async (tx) => {
      await tx.prepare(`
        UPDATE tickets SET status = ?, priority = ?, category = ?, resolution_note = ?, resolved_at = ? WHERE id = ?
      `).run(nextStatus, nextPriority, nextCategory, nextNote, resolvedAt, existing.id);
      await writeAuditLog(tx, {
        tenantId: existing.tenant_id,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "admin.ticket_updated",
        entityType: "ticket",
        entityId: existing.id,
        before: { status: existing.status, priority: existing.priority },
        after: { status: nextStatus, priority: nextPriority, category: nextCategory, resolutionNote: nextNote }
      });
    });

    return { ok: true, id: existing.id, status: nextStatus, priority: nextPriority, category: nextCategory, resolutionNote: nextNote };
  });

  // ---------- CROSS-TENANT EVENT OUTBOX MONITOR ----------
  app.get("/api/admin/outbox", { preHandler: requirePlatformAdmin }, async () => {
    const rows = await db.prepare(`
      SELECT o.id, o.tenant_id, o.event_type, o.aggregate_type, o.aggregate_id, o.status, o.attempts, o.last_error, o.created_at,
             t.business_name AS tenant_business_name
      FROM outbox_events o
      LEFT JOIN tenants t ON t.id = o.tenant_id
      ORDER BY o.created_at DESC
      LIMIT 40
    `).all();
    return { events: rows };
  });

  app.post("/api/admin/outbox/:id/retry", { preHandler: requirePlatformAdmin }, async (req, reply) => {
    const existing = await db.prepare("SELECT * FROM outbox_events WHERE id = ?").get(req.params.id);
    if (!existing) return reply.code(404).send({ error: "Outbox event not found." });

    await db.prepare(`
      UPDATE outbox_events SET status = 'pending', last_error = NULL, available_at = ? WHERE id = ?
    `).run(new Date().toISOString(), existing.id);

    eventBus?.scheduleDrain();
    return { ok: true, id: existing.id, status: "pending" };
  });
}
