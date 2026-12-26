import { CURRENCIES } from "../shared/catalog.js";
import { verifyToken } from "../utils/security.js";
import { isPlatformAdmin } from "../utils/subscriptionBilling.js";

export function formatMoney(amountMinor, currencyCode = "BDT") {
  const cur = CURRENCIES[currencyCode] || CURRENCIES.BDT;
  const converted = Number(amountMinor || 0) * cur.rateFromBDT;
  const formatted = converted.toLocaleString("en-US", {
    minimumFractionDigits: cur.decimals,
    maximumFractionDigits: cur.decimals
  });
  return `${cur.symbol}${formatted}`;
}

export function attachAuth(app, db) {
  app.decorateRequest("auth", null);

  app.addHook("preHandler", async (req) => {
    let token = req.cookies?.nc_session;
    if (!token && req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.slice(7).trim();
    }
    if (!token) return;

    const payload = verifyToken(token);
    if (!payload || !payload.userId || !payload.tenantId) return;
    if (payload.exp && Date.now() > payload.exp) return;

    const membership = (await db.prepare(`
      SELECT m.role, m.department_id, u.id AS user_id, u.email, u.full_name, u.phone,
             t.id AS tenant_id, t.slug, t.business_name, t.business_type, t.stage, t.default_currency,
             t.plan_tier, t.store_status, t.is_sandbox, t.expires_at
      FROM memberships m
      JOIN users u ON u.id = m.user_id
      JOIN tenants t ON t.id = m.tenant_id
      WHERE m.user_id = ? AND m.tenant_id = ?
    `).get(payload.userId, payload.tenantId));

    if (!membership) return;
    req.auth = {
      userId: membership.user_id,
      email: membership.email,
      fullName: membership.full_name,
      phone: membership.phone,
      tenantId: membership.tenant_id,
      slug: membership.slug,
      businessName: membership.business_name,
      businessType: membership.business_type,
      stage: membership.stage,
      defaultCurrency: membership.default_currency,
      planTier: membership.plan_tier,
      storeStatus: membership.store_status,
      isSandbox: Boolean(membership.is_sandbox),
      expiresAt: membership.expires_at,
      role: membership.role,
      departmentId: membership.department_id,
      isPlatformAdmin: isPlatformAdmin({ role: membership.role, tenantId: membership.tenant_id })
    };
  });
}

export async function requireAuth(req, reply) {
  if (!req.auth) {
    return reply.code(401).send({ error: "Authentication required", code: "UNAUTHORIZED" });
  }
}

export function requireRole(allowedRoles) {
  return async function roleGuard(req, reply) {
    if (!req.auth) {
      return reply.code(401).send({ error: "Authentication required", code: "UNAUTHORIZED" });
    }
    if (!allowedRoles.includes(req.auth.role)) {
      return reply.code(403).send({
        error: `Access denied for role '${req.auth.role}'. Required: ${allowedRoles.join(", ")}.`,
        code: "FORBIDDEN"
      });
    }
  };
}
