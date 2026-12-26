import { z } from "zod";
import {
  BUSINESS_STAGES,
  BUSINESS_TYPES,
  DEFAULT_BUSINESS_STAGE
} from "../shared/business.js";
import { seedTenantWorkspace, withTransaction, writeAuditLog } from "../db/database.js";
import { requireAuth } from "../middleware/auth.js";
import { hashPassword, signToken, uid, verifyPassword } from "../utils/security.js";
import { isPlatformAdmin } from "../utils/subscriptionBilling.js";
import { resolveMerchantEntitlements } from "../shared/profiles.js";

const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name (at least 2 characters).").max(120),
  phone: z
    .string()
    .trim()
    .min(6, "Enter a phone number with at least 6 digits.")
    .max(32)
    .refine((val) => val.replace(/[^\d]/g, "").length >= 6, "Enter a phone number with at least 6 digits."),
  email: z.string().trim().email("Enter a valid email address.").max(180),
  password: z.string().min(6, "Use at least 6 characters.").max(128),
  businessName: z.string().trim().min(2, "Enter your registered or trading business name.").max(140),
  businessType: z.enum(BUSINESS_TYPES, { message: "Choose the business type that fits best." }),
  stage: z.enum(BUSINESS_STAGES, { message: "Choose your current business stage." }).default(DEFAULT_BUSINESS_STAGE)
});

function isUniqueEmailViolation(error) {
  if (!error) return false;
  const code = String(error.code || "");
  const message = String(error.message || "").toLowerCase();
  return code === "23505" || code === "SQLITE_CONSTRAINT_UNIQUE" || message.includes("unique") || message.includes("duplicate key");
}

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").optional(),
  password: z.string().min(1, "Enter your password.").optional(),
  demoRole: z.enum(["Owner", "Staff", "Inventory", "Customer"]).optional(),
  portal: z.enum(["merchant", "admin"]).optional()
});

function setSessionCookie(reply, token) {
  reply.setCookie("nc_session", token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });
}

export function registerAuthRoutes(app, db) {
  app.post("/api/auth/register", async (req, reply) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid registration input", issues: parsed.error.flatten() });
    }
    const { fullName, phone, email, password, businessName, businessType, stage } = parsed.data;
    const normalizedEmail = email.toLowerCase();
    const existing = (await db.prepare("SELECT id FROM users WHERE LOWER(email) = LOWER(?)").get(normalizedEmail));
    if (existing) {
      return reply.code(409).send({ error: "An account with this email already exists." });
    }

    const userId = uid("usr");
    const tenantId = uid("ten");
    const slugBase = businessName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 28) || "merchant";
    const slug = `${slugBase}-${tenantId.slice(-4)}`;
    const now = new Date().toISOString();

    try {
      await withTransaction(db, async (tx) => {
        (await tx.prepare(`
          INSERT INTO users (id, email, phone, full_name, password_hash, created_at)
          VALUES (?, ?, ?, ?, ?, ?)
        `).run(userId, normalizedEmail, phone, fullName, hashPassword(password), now));

        await seedTenantWorkspace(tx, {
          tenantId,
          slug,
          businessName,
          businessType,
          stage,
          isSandbox: false,
          actorUserId: userId,
          createDemoUsers: false
        });

        (await tx.prepare(`
          INSERT INTO memberships (id, tenant_id, user_id, role, created_at)
          VALUES (?, ?, ?, 'Owner', ?)
        `).run(uid("mem"), tenantId, userId, now));

        await writeAuditLog(tx, {
          tenantId,
          actorUserId: userId,
          actorRole: "Owner",
          action: "auth.registered",
          entityType: "user",
          entityId: userId,
          after: { email: normalizedEmail, phone, fullName, businessName, businessType, stage }
        });
      });
    } catch (error) {
      if (isUniqueEmailViolation(error)) {
        return reply.code(409).send({ error: "An account with this email already exists." });
      }
      throw error;
    }

    const token = signToken({ userId, tenantId, role: "Owner", exp: Date.now() + 7 * 86400 * 1000 });
    setSessionCookie(reply, token);
    return reply.code(201).send({
      token,
      user: {
        userId,
        email: normalizedEmail,
        fullName,
        phone,
        role: "Owner",
        tenantId,
        slug,
        businessName,
        businessType,
        stage,
        createdAt: now
      }
    });
  });

  app.post("/api/auth/login", async (req, reply) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid login payload" });
    }
    const { email, password, demoRole, portal } = parsed.data;

    if (portal === "admin" && demoRole) {
      return reply.code(403).send({ error: "Demo role login is not permitted on the NineCube HQ Admin portal." });
    }

    let row;
    if (demoRole) {
      const roleEmailMap = {
        Owner: "owner@dhakathread.com",
        Staff: "staff@dhakathread.com",
        Inventory: "inventory@dhakathread.com",
        Customer: "customer@dhakathread.com"
      };
      row = (await db.prepare(`
        SELECT u.*, m.tenant_id, m.role, t.slug, t.business_name, t.business_type, t.stage
        FROM users u
        JOIN memberships m ON m.user_id = u.id
        JOIN tenants t ON t.id = m.tenant_id
        WHERE u.email = ? AND t.id = 'ten_dhaka_thread'
      `).get(roleEmailMap[demoRole]));
    } else {
      if (!email || !password) {
        return reply.code(400).send({ error: "Email and password are required." });
      }
      row = (await db.prepare(`
        SELECT u.*, m.tenant_id, m.role, t.slug, t.business_name, t.business_type, t.stage
        FROM users u
        JOIN memberships m ON m.user_id = u.id
        JOIN tenants t ON t.id = m.tenant_id
        WHERE LOWER(u.email) = LOWER(?)
        ORDER BY t.is_sandbox ASC, m.created_at DESC
        LIMIT 1
      `).get(email));
      if (!row || !verifyPassword(password, row.password_hash)) {
        return reply.code(401).send({ error: "Invalid email or password." });
      }
    }

    if (!row) {
      return reply.code(404).send({ error: "Account not found." });
    }

    const platformAdmin = isPlatformAdmin({ role: row.role, tenantId: row.tenant_id });
    if (portal === "admin" && !platformAdmin) {
      return reply.code(403).send({
        error: "This portal is restricted to NineCube HQ platform administrators. Please sign in through the Merchant Portal."
      });
    }

    await writeAuditLog(db, {
      tenantId: row.tenant_id,
      actorUserId: row.id,
      actorRole: row.role,
      action: demoRole ? "auth.demo_role_login" : portal === "admin" ? "auth.admin_login" : "auth.login",
      entityType: "session",
      entityId: row.id,
      after: { role: row.role, portal: portal || "merchant" }
    });

    const token = signToken({ userId: row.id, tenantId: row.tenant_id, role: row.role, exp: Date.now() + 7 * 86400 * 1000 });
    setSessionCookie(reply, token);
    return reply.send({
      token,
      user: {
        userId: row.id,
        email: row.email,
        fullName: row.full_name,
        phone: row.phone,
        role: row.role,
        tenantId: row.tenant_id,
        slug: row.slug,
        businessName: row.business_name,
        businessType: row.business_type,
        stage: row.stage,
        isPlatformAdmin: platformAdmin
      }
    });
  });

  app.post("/api/auth/sandbox", async (_req, reply) => {
    const tenantId = uid("sbx");
    const userId = uid("usr");
    const slug = `sandbox-${tenantId.slice(-5)}`;
    const now = new Date().toISOString();

    await withTransaction(db, async (tx) => {
      (await tx.prepare(`
        INSERT INTO users (id, email, phone, full_name, password_hash, created_at)
        VALUES (?, ?, '+880 1700 000000', 'Sandbox Explorer', ?, ?)
      `).run(userId, `${slug}@sandbox.ninecubedigital.online`, hashPassword("Sandbox2026!"), now));

      await seedTenantWorkspace(tx, {
        tenantId,
        slug,
        businessName: "Dhaka Craft Sandbox",
        businessType: "Retail / E-commerce",
        stage: "Already selling",
        isSandbox: true,
        actorUserId: userId,
        createDemoUsers: false
      });

      (await tx.prepare(`
        INSERT INTO memberships (id, tenant_id, user_id, role, created_at)
        VALUES (?, ?, ?, 'Owner', ?)
      `).run(uid("mem"), tenantId, userId, now));
    });

    const token = signToken({ userId, tenantId, role: "Owner", exp: Date.now() + 24 * 60 * 60 * 1000 });
    setSessionCookie(reply, token);
    return reply.code(201).send({
      token,
      user: {
        userId,
        email: `${slug}@sandbox.ninecubedigital.online`,
        fullName: "Sandbox Explorer",
        role: "Owner",
        tenantId,
        slug,
        businessName: "Dhaka Craft Sandbox",
        businessType: "Retail / E-commerce",
        stage: "Already selling",
        isSandbox: true
      }
    });
  });

  app.post("/api/auth/logout", async (req, reply) => {
    if (req.auth) {
      await writeAuditLog(db, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "auth.logout",
        entityType: "session",
        entityId: req.auth.userId
      });
    }
    reply.clearCookie("nc_session", { path: "/" });
    return reply.send({ ok: true });
  });

  app.get("/api/auth/me", { preHandler: requireAuth }, async (req) => {
    const [tState, tenantRow, subRows] = await Promise.all([
      db.prepare("SELECT * FROM tenant_state WHERE tenant_id = ?").get(req.auth.tenantId),
      db.prepare("SELECT * FROM tenants WHERE id = ?").get(req.auth.tenantId),
      db.prepare("SELECT solution_id, status FROM subscriptions WHERE tenant_id = ?").all(req.auth.tenantId)
    ]);
    const entitlements = resolveMerchantEntitlements({
      tenant: tenantRow || req.auth,
      subscriptions: subRows,
      role: req.auth.role,
      departmentId: req.auth.departmentId || null
    });
    return {
      user: req.auth,
      entitlements,
      tenantState: tState
        ? {
            activation: JSON.parse(tState.activation_json),
            dismissed: JSON.parse(tState.dismissed_json),
            billingSettings: JSON.parse(tState.billing_settings_json)
          }
        : { activation: {}, dismissed: {}, billingSettings: {} }
    };
  });
}
