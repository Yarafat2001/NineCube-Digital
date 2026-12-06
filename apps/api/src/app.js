import Fastify from "fastify";
import cookie from "@fastify/cookie";
import cors from "@fastify/cors";
import fastifyStatic from "@fastify/static";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createDatabase, seedTenantWorkspace } from "./db/database.js";
import { attachAuth } from "./middleware/auth.js";
import { registerAuthRoutes } from "./routes/auth.js";
import { registerPublicSsrRoutes } from "./routes/public-ssr.js";
import { registerOpsRoutes } from "./routes/ops.js";
import { registerExecutiveRoutes } from "./routes/executive.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function buildApp({
  dbPath = process.env.DB_PATH || path.resolve(__dirname, "../../data/ninecube.db"),
  logger = false
} = {}) {
  const db = createDatabase(dbPath);

  const existingTenant = db.prepare("SELECT id FROM tenants WHERE id = 'ten_dhaka_thread'").get();
  if (!existingTenant) {
    seedTenantWorkspace(db, {
      tenantId: "ten_dhaka_thread",
      slug: "dhaka-thread",
      businessName: "Dhaka Thread & Co.",
      businessType: "Fashion / Lifestyle",
      stage: "Growing an existing business",
      isSandbox: false,
      actorUserId: "usr_owner_demo",
      createDemoUsers: true
    });
  }

  const app = Fastify({ logger });
  app.register(cors, { origin: true, credentials: true });
  app.register(cookie);

  attachAuth(app, db);

  app.get("/api/health", async () => ({ ok: true, service: "ninecube-hub-api", runtime: process.version }));

  registerAuthRoutes(app, db);
  registerPublicSsrRoutes(app, db);
  registerOpsRoutes(app, db);
  registerExecutiveRoutes(app, db);

  const webDistDir = path.resolve(__dirname, "../../../apps/web/dist");
  const fallbackDistDir = path.resolve(__dirname, "../../web/dist");
  const distDir = fs.existsSync(webDistDir) ? webDistDir : fs.existsSync(fallbackDistDir) ? fallbackDistDir : null;

  if (distDir) {
    app.register(fastifyStatic, { root: distDir, prefix: "/" });
    app.setNotFoundHandler((req, reply) => {
      if (req.url.startsWith("/api/") || req.url.startsWith("/shop/") || req.url.startsWith("/pay/")) {
        return reply.code(404).send({ error: "Not found" });
      }
      return reply.sendFile("index.html");
    });
  }

  app.addHook("onClose", async () => {
    try { db.close(); } catch {}
  });

  return { app, db };
}
