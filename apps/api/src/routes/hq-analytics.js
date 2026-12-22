import { z } from "zod";
import { withTransaction, writeAuditLog } from "../db/database.js";
import { requireRole } from "../middleware/auth.js";
import { BUNDLED_TIERS } from "../shared/catalog.js";
import { uid } from "../utils/security.js";
import {
  PLATFORM_ADMIN_TENANT_ID,
  daysUntil,
  requirePlatformAdmin
} from "../utils/subscriptionBilling.js";

const TIER_PRICE_MAP = Object.fromEntries(
  BUNDLED_TIERS.map((t) => [t.id, Number(t.monthlyMinorBDT || 0)])
);

const retentionActionSchema = z.object({
  eventType: z.enum(["stay_saved", "suspended", "reactivated", "trial_extended", "cancel_requested"]),
  reasonCategory: z.string().trim().min(2).max(80),
  note: z.string().max(600).optional().default(""),
  extendDays: z.number().int().min(1).max(90).optional()
});

const cancelSubSchema = z.object({
  reasonCategory: z.string().trim().min(2).max(80),
  note: z.string().max(600).optional().default("")
});

const reviewCreateSchema = z.object({
  serviceId: z.string().trim().max(80).nullable().optional(),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional().default(""),
  comment: z.string().trim().min(4).max(1200)
});

const reviewReplySchema = z.object({
  hqReply: z.string().trim().min(2).max(1000)
});

function computeSentiment(rating) {
  if (rating >= 4) return "positive";
  if (rating === 3) return "neutral";
  return "negative";
}

export function registerHqAnalyticsRoutes(app, db) {
  // ---------- HQ EXECUTIVE SUMMARY DASHBOARD (Platform Admin only) ----------
  app.get("/api/admin/dashboard", { preHandler: requirePlatformAdmin }, async () => {
    const [tenants, subRows, invRows, payRows, reqRows, ticketRows, reviewRows, outboxRows] = await Promise.all([
      db.prepare("SELECT * FROM tenants WHERE is_sandbox = 0 AND id != ? ORDER BY created_at DESC").all(PLATFORM_ADMIN_TENANT_ID),
      db.prepare("SELECT * FROM subscriptions").all(),
      db.prepare("SELECT id, tenant_id, status, total_minor, created_at FROM invoices").all(),
      db.prepare("SELECT id, tenant_id, status, amount_minor FROM payments").all(),
      db.prepare("SELECT id, tenant_id, status, lead_stage, created_at FROM service_requests").all(),
      db.prepare("SELECT id, tenant_id, status, priority, category, created_at, resolved_at FROM tickets").all(),
      db.prepare(`
        SELECT r.*, t.business_name AS tenant_business_name
        FROM merchant_reviews r
        LEFT JOIN tenants t ON t.id = r.tenant_id
        ORDER BY r.created_at DESC
      `).all(),
      db.prepare("SELECT status, COUNT(*) AS c FROM outbox_events GROUP BY status").all()
    ]);

    const tenantIds = new Set(tenants.map((t) => t.id));
    const clientSubs = subRows.filter((s) => tenantIds.has(s.tenant_id));
    const clientInvs = invRows.filter((i) => tenantIds.has(i.tenant_id));
    const clientPays = payRows.filter((p) => tenantIds.has(p.tenant_id));

    let mrrMinor = 0;
    const subsByTenant = new Map();
    for (const s of clientSubs) {
      if (!subsByTenant.has(s.tenant_id)) subsByTenant.set(s.tenant_id, []);
      subsByTenant.get(s.tenant_id).push(s);
    }

    const thisMonthPrefix = new Date().toISOString().slice(0, 7);
    let live = 0, trial = 0, pastDue = 0, suspended = 0, atRisk = 0, churned = 0, newThisMonth = 0;
    let expiring7d = 0, expiring14d = 0, expiring30d = 0;

    for (const t of tenants) {
      if (String(t.created_at || "").startsWith(thisMonthPrefix)) newThisMonth += 1;
      if (t.store_status === "Live") live += 1;
      else if (t.store_status === "Trial") trial += 1;
      else if (t.store_status === "Past Due") pastDue += 1;
      else if (t.store_status === "Suspended") suspended += 1;

      if (t.retention_status === "Watch" || t.retention_status === "Save in progress" || t.retention_status === "Insisted exit") {
        atRisk += 1;
      }
      if (t.lifecycle_stage === "Churned" || t.retention_status === "Churned") churned += 1;

      const d = daysUntil(t.renews_at);
      if (d !== null && d >= 0) {
        if (d <= 7) expiring7d += 1;
        if (d <= 14) expiring14d += 1;
        if (d <= 30) expiring30d += 1;
      }

      if (t.store_status === "Live" || t.store_status === "Trial") {
        const ts = (subsByTenant.get(t.id) || []).filter((s) => s.status === "Active" || s.status === "Pending payment");
        const subMrr = ts.reduce((sum, s) => sum + Number(s.price_minor || 0), 0);
        mrrMinor += subMrr > 0 ? subMrr : (TIER_PRICE_MAP[t.plan_tier] ?? 0);
      }
    }

    let collectedMinor = 0;
    for (const p of clientPays) {
      if (p.status === "Settled") collectedMinor += Number(p.amount_minor || 0);
    }

    let paidInvs = 0, unpaidInvs = 0, unpaidMinor = 0, overdueMinor = 0;
    for (const i of clientInvs) {
      if (i.status === "Paid") paidInvs += 1;
      else if (i.status === "Sent") { unpaidInvs += 1; unpaidMinor += Number(i.total_minor || 0); }
      else if (i.status === "Overdue") { unpaidInvs += 1; unpaidMinor += Number(i.total_minor || 0); overdueMinor += Number(i.total_minor || 0); }
    }

    const subStats = {
      active: clientSubs.filter((s) => s.status === "Active").length,
      pendingPayment: clientSubs.filter((s) => s.status === "Pending payment").length,
      pastDue: clientSubs.filter((s) => s.status === "Past due").length,
      suspended: clientSubs.filter((s) => s.status === "Suspended").length,
      cancelled: clientSubs.filter((s) => s.status === "Cancelled").length,
      renewedCount: clientSubs.filter((s) => Boolean(s.last_renewed_at)).length,
      paid: paidInvs,
      unpaid: unpaidInvs,
      trial,
      expiring7d,
      expiring14d,
      expiring30d
    };

    const funnel = {
      newLeads: reqRows.filter((r) => (r.lead_stage || "New") === "New").length,
      contacted: reqRows.filter((r) => r.lead_stage === "Contacted").length,
      demo: reqRows.filter((r) => r.lead_stage === "Demo").length,
      proposal: reqRows.filter((r) => r.lead_stage === "Proposal").length,
      won: reqRows.filter((r) => r.lead_stage === "Won" || r.status === "Completed").length,
      lost: reqRows.filter((r) => r.lead_stage === "Lost" || r.status === "Declined").length,
      trialToPaidRate: (live + trial) > 0 ? Math.round((live / (live + trial)) * 100) : 0
    };

    const positive = reviewRows.filter((r) => r.sentiment === "positive").length;
    const neutral = reviewRows.filter((r) => r.sentiment === "neutral").length;
    const negative = reviewRows.filter((r) => r.sentiment === "negative").length;
    const avgRating = reviewRows.length > 0
      ? Math.round((reviewRows.reduce((s, r) => s + Number(r.rating || 0), 0) / reviewRows.length) * 10) / 10
      : 0;

    const resolvedTickets = ticketRows.filter((t) => t.status === "Resolved");
    let avgResolutionHours = 0;
    const withDuration = resolvedTickets.filter((t) => t.resolved_at && t.created_at);
    if (withDuration.length > 0) {
      const totalHrs = withDuration.reduce((sum, t) => {
        const ms = Math.max(0, Date.parse(t.resolved_at) - Date.parse(t.created_at));
        return sum + ms / (1000 * 60 * 60);
      }, 0);
      avgResolutionHours = Math.round((totalHrs / withDuration.length) * 10) / 10;
    }

    const outboxCounts = { pending: 0, processing: 0, processed: 0, failed: 0 };
    for (const r of outboxRows) {
      if (r.status in outboxCounts) outboxCounts[r.status] = Number(r.c || 0);
    }

    return {
      revenue: {
        mrrMinor,
        arrMinor: mrrMinor * 12,
        collectedMinor,
        unpaidMinor,
        overdueMinor
      },
      merchants: {
        total: tenants.length,
        live,
        trial,
        pastDue,
        suspended,
        atRisk,
        churned,
        newThisMonth
      },
      subscriptions: subStats,
      funnel,
      reviews: {
        avgRating,
        totalReviews: reviewRows.length,
        positive,
        neutral,
        negative,
        latest: reviewRows.slice(0, 6)
      },
      tickets: {
        open: ticketRows.filter((t) => t.status === "Open").length,
        inProgress: ticketRows.filter((t) => t.status === "In Progress").length,
        resolved: resolvedTickets.length,
        urgent: ticketRows.filter((t) => t.priority === "Urgent" && t.status !== "Resolved").length,
        avgResolutionHours
      },
      systemHealth: {
        dbEngine: db.dialect === "postgres" ? "PostgreSQL" : "SQLite",
        outboxPending: outboxCounts.pending + outboxCounts.processing,
        outboxFailed: outboxCounts.failed,
        outboxProcessed: outboxCounts.processed,
        uptimeSeconds: Math.round(process.uptime())
      }
    };
  });

  // ---------- MERCHANT 360 REPORT (Platform Admin only) ----------
  app.get("/api/admin/merchants/:tenantId/report", { preHandler: requirePlatformAdmin }, async (req, reply) => {
    const tid = req.params.tenantId;
    const tenant = await db.prepare("SELECT * FROM tenants WHERE id = ? AND is_sandbox = 0 AND id != ?").get(tid, PLATFORM_ADMIN_TENANT_ID);
    if (!tenant) return reply.code(404).send({ error: "Merchant not found." });

    const [subs, invoices, payments, tickets, reviews, retentionEvents, auditLogs] = await Promise.all([
      db.prepare("SELECT * FROM subscriptions WHERE tenant_id = ? ORDER BY created_at DESC").all(tid),
      db.prepare("SELECT id, invoice_number, pay_token, status, total_minor, due_date, paid_at, created_at FROM invoices WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 25").all(tid),
      db.prepare("SELECT id, invoice_id, gateway, amount_minor, status, settled_at FROM payments WHERE tenant_id = ? ORDER BY settled_at DESC LIMIT 25").all(tid),
      db.prepare("SELECT id, ticket_number, subject, status, priority, category, resolution_note, resolved_at, created_at FROM tickets WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 25").all(tid),
      db.prepare("SELECT * FROM merchant_reviews WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 20").all(tid),
      db.prepare("SELECT * FROM retention_events WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 30").all(tid),
      db.prepare("SELECT id, actor_role, action, entity_type, after_json, created_at FROM audit_logs WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 20").all(tid)
    ]);

    const totalPaidMinor = payments.filter((p) => p.status === "Settled").reduce((s, p) => s + Number(p.amount_minor || 0), 0);
    const totalUnpaidMinor = invoices.filter((i) => i.status === "Sent" || i.status === "Overdue").reduce((s, i) => s + Number(i.total_minor || 0), 0);
    const avgRating = reviews.length > 0 ? Math.round((reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / reviews.length) * 10) / 10 : null;

    return {
      tenant: {
        id: tenant.id,
        slug: tenant.slug,
        businessName: tenant.business_name,
        businessType: tenant.business_type,
        planTier: tenant.plan_tier,
        storeStatus: tenant.store_status,
        lifecycleStage: tenant.lifecycle_stage || "Active",
        healthScore: Number(tenant.health_score ?? 80),
        retentionStatus: tenant.retention_status || "Healthy",
        exitReason: tenant.exit_reason || null,
        exitNote: tenant.exit_note || null,
        trialEndsAt: tenant.trial_ends_at || null,
        renewsAt: tenant.renews_at || null,
        daysUntilRenewal: daysUntil(tenant.renews_at)
      },
      financials: { totalPaidMinor, totalUnpaidMinor, paidInvoicesCount: invoices.filter((i) => i.status === "Paid").length, unpaidInvoicesCount: invoices.filter((i) => i.status === "Sent" || i.status === "Overdue").length },
      avgRating,
      subscriptions: subs,
      invoices,
      payments,
      tickets,
      reviews,
      retentionEvents,
      auditLogs
    };
  });

  // ---------- RETENTION / STAY-OR-EXIT EVENT LOGGING (Platform Admin only) ----------
  app.post("/api/admin/merchants/:tenantId/retention", { preHandler: requirePlatformAdmin }, async (req, reply) => {
    const parsed = retentionActionSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return reply.code(400).send({ error: "Provide event type and reason category.", issues: parsed.error.flatten() });
    }
    const tid = req.params.tenantId;
    const tenant = await db.prepare("SELECT * FROM tenants WHERE id = ? AND is_sandbox = 0 AND id != ?").get(tid, PLATFORM_ADMIN_TENANT_ID);
    if (!tenant) return reply.code(404).send({ error: "Merchant not found." });

    const { eventType, reasonCategory, note, extendDays } = parsed.data;
    const now = new Date().toISOString();
    const id = uid("ret");

    await withTransaction(db, async (tx) => {
      await tx.prepare(`
        INSERT INTO retention_events (id, tenant_id, actor_user_id, actor_role, event_type, reason_category, note, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, tid, req.auth.userId, req.auth.role, eventType, reasonCategory, note, now);

      if (eventType === "suspended") {
        await tx.prepare(`
          UPDATE tenants SET store_status = 'Suspended', retention_status = 'Insisted exit', exit_reason = ?, exit_note = ? WHERE id = ?
        `).run(reasonCategory, note, tid);
      } else if (eventType === "reactivated" || eventType === "stay_saved") {
        await tx.prepare(`
          UPDATE tenants SET store_status = 'Live', retention_status = 'Healthy', lifecycle_stage = 'Active', exit_reason = NULL, exit_note = NULL WHERE id = ?
        `).run(tid);
      } else if (eventType === "cancel_requested") {
        await tx.prepare(`
          UPDATE tenants SET retention_status = 'Save in progress', exit_reason = ?, exit_note = ? WHERE id = ?
        `).run(reasonCategory, note, tid);
      } else if (eventType === "trial_extended") {
        const base = tenant.trial_ends_at && Date.parse(tenant.trial_ends_at) > Date.now()
          ? Date.parse(tenant.trial_ends_at)
          : Date.now();
        const nextTrial = new Date(base + (extendDays || 7) * 86400 * 1000).toISOString();
        await tx.prepare(`
          UPDATE tenants SET store_status = 'Trial', lifecycle_stage = 'Trial', trial_ends_at = ? WHERE id = ?
        `).run(nextTrial, tid);
      }

      await writeAuditLog(tx, {
        tenantId: tid,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: `retention.${eventType}`,
        entityType: "tenant",
        entityId: tid,
        after: { eventType, reasonCategory, note }
      });
    });

    return reply.code(201).send({ ok: true, id, eventType, reasonCategory });
  });

  // ---------- OWNER-INITIATED CANCEL WITH MANDATORY REASON ----------
  app.post("/api/subscriptions/:id/cancel", { preHandler: requireRole(["Owner"]) }, async (req, reply) => {
    const parsed = cancelSubSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return reply.code(400).send({ error: "Please select a cancellation reason.", issues: parsed.error.flatten() });
    }
    const existing = await db.prepare("SELECT * FROM subscriptions WHERE id = ? AND tenant_id = ?").get(req.params.id, req.auth.tenantId);
    if (!existing) return reply.code(404).send({ error: "Subscription not found." });

    const { reasonCategory, note } = parsed.data;
    const now = new Date().toISOString();

    await withTransaction(db, async (tx) => {
      await tx.prepare("UPDATE subscriptions SET status = 'Cancelled', auto_renew = 0, updated_at = ? WHERE id = ?").run(now, existing.id);
      await tx.prepare(`
        INSERT INTO retention_events (id, tenant_id, actor_user_id, actor_role, event_type, reason_category, note, created_at)
        VALUES (?, ?, ?, 'Owner', 'cancel_requested', ?, ?, ?)
      `).run(uid("ret"), req.auth.tenantId, req.auth.userId, reasonCategory, `${existing.solution_name}: ${note}`.trim(), now);
      await tx.prepare(`
        UPDATE tenants SET retention_status = 'Save in progress', exit_reason = ?, exit_note = ? WHERE id = ?
      `).run(reasonCategory, note, req.auth.tenantId);

      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: "Owner",
        action: "subscription.cancelled_with_reason",
        entityType: "subscription",
        entityId: existing.id,
        after: { reasonCategory, note }
      });
    });

    return { ok: true, status: "Cancelled", reasonCategory };
  });

  // ---------- MERCHANT RATINGS & REVIEWS ----------
  app.get("/api/merchant/reviews", { preHandler: requireRole(["Owner"]) }, async (req) => {
    const rows = await db.prepare("SELECT * FROM merchant_reviews WHERE tenant_id = ? ORDER BY created_at DESC").all(req.auth.tenantId);
    return { reviews: rows };
  });

  app.post("/api/merchant/reviews", { preHandler: requireRole(["Owner"]) }, async (req, reply) => {
    const parsed = reviewCreateSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return reply.code(400).send({ error: "Provide a 1–5 star rating and short comment.", issues: parsed.error.flatten() });
    }
    const id = uid("rev");
    const now = new Date().toISOString();
    const sentiment = computeSentiment(parsed.data.rating);

    await withTransaction(db, async (tx) => {
      await tx.prepare(`
        INSERT INTO merchant_reviews (id, tenant_id, author_user_id, service_id, rating, title, comment, sentiment, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id,
        req.auth.tenantId,
        req.auth.userId,
        parsed.data.serviceId || null,
        parsed.data.rating,
        parsed.data.title || "",
        parsed.data.comment,
        sentiment,
        now
      );

      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: "Owner",
        action: "review.submitted",
        entityType: "merchant_review",
        entityId: id,
        after: { rating: parsed.data.rating, sentiment }
      });
    });

    return reply.code(201).send(await db.prepare("SELECT * FROM merchant_reviews WHERE id = ?").get(id));
  });

  app.get("/api/admin/reviews", { preHandler: requirePlatformAdmin }, async () => {
    const rows = await db.prepare(`
      SELECT r.*, t.business_name AS tenant_business_name
      FROM merchant_reviews r
      LEFT JOIN tenants t ON t.id = r.tenant_id
      ORDER BY r.created_at DESC
    `).all();
    return { reviews: rows };
  });

  app.patch("/api/admin/reviews/:id/reply", { preHandler: requirePlatformAdmin }, async (req, reply) => {
    const parsed = reviewReplySchema.safeParse(req.body || {});
    if (!parsed.success) {
      return reply.code(400).send({ error: "Reply text is required." });
    }
    const existing = await db.prepare("SELECT * FROM merchant_reviews WHERE id = ?").get(req.params.id);
    if (!existing) return reply.code(404).send({ error: "Review not found." });

    const now = new Date().toISOString();
    await db.prepare("UPDATE merchant_reviews SET hq_reply = ?, replied_at = ? WHERE id = ?").run(parsed.data.hqReply, now, existing.id);
    return { ok: true, id: existing.id, hqReply: parsed.data.hqReply, repliedAt: now };
  });
}
