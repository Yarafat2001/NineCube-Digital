import { writeAuditLog } from "../db/database.js";

export const PLATFORM_ADMIN_TENANT_ID = process.env.PLATFORM_ADMIN_TENANT_ID || "ten_ninecube_hq";

export function isPlatformAdmin(auth) {
  return Boolean(auth && auth.role === "Owner" && auth.tenantId === PLATFORM_ADMIN_TENANT_ID);
}

export async function requirePlatformAdmin(req, reply) {
  if (!req.auth) {
    return reply.code(401).send({ error: "Authentication required" });
  }
  if (!isPlatformAdmin(req.auth)) {
    return reply.code(403).send({ error: "Platform administrator privileges are required for this action." });
  }
}

export function cycleFromMonths(months) {
  if (months >= 12) return "annual";
  if (months >= 3) return "quarterly";
  return "monthly";
}

export function addMonthsIso(baseIso, months) {
  const now = Date.now();
  const parsed = baseIso ? Date.parse(baseIso) : NaN;
  const startMs = Number.isFinite(parsed) && parsed > now ? parsed : now;
  const d = new Date(startMs);
  d.setUTCMonth(d.getUTCMonth() + months);
  return d.toISOString();
}

export function daysUntil(iso) {
  if (!iso) return null;
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return null;
  return Math.ceil((ms - Date.now()) / (24 * 60 * 60 * 1000));
}

export function computeRenewalHealth(status, renewsAt) {
  const s = String(status || "");
  if (s === "Cancelled") return "cancelled";
  if (s === "Suspended" || s === "Past due" || s === "Past Due") return "expired";
  if (s === "Selected" || s === "Pending payment") return "pending";
  const d = daysUntil(renewsAt);
  if (d === null) return "active";
  if (d < 0) return "expired";
  if (d <= 14) return "expiring_soon";
  return "active";
}

export function extractMonthsFromInvoice(invoice) {
  try {
    const items = typeof invoice.line_items_json === "string"
      ? JSON.parse(invoice.line_items_json)
      : invoice.line_items_json;
    const qty = Number(items?.[0]?.qty);
    if (Number.isFinite(qty) && qty >= 1 && qty <= 36) return Math.round(qty);
  } catch {
    // ignore malformed json
  }
  return 1;
}

/**
 * Activates any subscription linked to a newly settled renewal invoice.
 * Returns { isRenewalInvoice: boolean, subscriptionId?: string, renewsAt?: string }.
 */
export async function activateSubscriptionForInvoice(tx, { invoice, now, actorUserId = "system_billing", actorRole = "Owner" }) {
  const linkedSub = await tx.prepare(
    "SELECT * FROM subscriptions WHERE invoice_id = ? AND tenant_id = ? LIMIT 1"
  ).get(invoice.id, invoice.tenant_id);

  const isRenewalInvoice = Boolean(linkedSub) || String(invoice.invoice_number || "").startsWith("INV-RNW-");
  if (!linkedSub) {
    return { isRenewalInvoice };
  }

  const months = extractMonthsFromInvoice(invoice);
  const nextRenewsAt = addMonthsIso(linkedSub.renews_at, months);
  const nextCycle = cycleFromMonths(months);

  await tx.prepare(`
    UPDATE subscriptions
    SET status = 'Active', billing_cycle = ?, renews_at = ?, last_renewed_at = ?, updated_at = ?
    WHERE id = ? AND tenant_id = ?
  `).run(nextCycle, nextRenewsAt, now, now, linkedSub.id, invoice.tenant_id);

  if (String(linkedSub.solution_id || "").startsWith("bundle_")) {
    await tx.prepare(`
      UPDATE tenants
      SET plan_tier = ?, store_status = 'Live', renews_at = ?
      WHERE id = ?
    `).run(linkedSub.plan_name || "Professional", nextRenewsAt, invoice.tenant_id);
  }

  await writeAuditLog(tx, {
    tenantId: invoice.tenant_id,
    actorUserId,
    actorRole,
    action: "subscription.activated_on_payment",
    entityType: "subscription",
    entityId: linkedSub.id,
    before: { status: linkedSub.status, renewsAt: linkedSub.renews_at },
    after: { status: "Active", months, renewsAt: nextRenewsAt, invoiceId: invoice.id }
  });

  return { isRenewalInvoice: true, subscriptionId: linkedSub.id, renewsAt: nextRenewsAt, months };
}

/**
 * Reverts a pending renewal subscription cleanly if its linked invoice is voided.
 */
export async function handleVoidedSubscriptionInvoice(tx, { invoice, now }) {
  const linkedSub = await tx.prepare(
    "SELECT * FROM subscriptions WHERE invoice_id = ? AND tenant_id = ? LIMIT 1"
  ).get(invoice.id, invoice.tenant_id);
  if (!linkedSub) return false;

  if (linkedSub.status === "Pending payment") {
    await tx.prepare(`
      UPDATE subscriptions
      SET status = 'Past due', invoice_id = NULL, updated_at = ?
      WHERE id = ? AND tenant_id = ?
    `).run(now, linkedSub.id, invoice.tenant_id);
  } else {
    await tx.prepare(`
      UPDATE subscriptions SET invoice_id = NULL, updated_at = ? WHERE id = ? AND tenant_id = ?
    `).run(now, linkedSub.id, invoice.tenant_id);
  }
  return true;
}
