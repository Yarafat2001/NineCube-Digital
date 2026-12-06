import Fastify from "fastify";
import cookie from "@fastify/cookie";
import cors from "@fastify/cors";
import fastifyStatic from "@fastify/static";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createDatabase, seedTenantWorkspace, withTransaction } from "./db/database.js";
import { createPostgresDatabase } from "./db/postgres.js";
import { attachAuth } from "./middleware/auth.js";
import { registerAuthRoutes } from "./routes/auth.js";
import { registerPublicSsrRoutes } from "./routes/public-ssr.js";
import { registerOpsRoutes } from "./routes/ops.js";
import { registerExecutiveRoutes } from "./routes/executive.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export async function buildApp(options = {}) {
  const logger = options.logger ?? false;
  const databaseUrl = options.databaseUrl ?? (Object.hasOwn(options, "dbPath") ? null : process.env.DATABASE_URL);
  const dbPath = options.dbPath || process.env.DB_PATH || path.resolve(__dirname, "../../data/ninecube.db");

  let db;
  if (databaseUrl) {
    try {
      db = await createPostgresDatabase(databaseUrl);
    } catch (error) {
      console.warn("[NineCube] PostgreSQL connection failed — falling back to built-in SQLite:", error.message);
      db = createDatabase(dbPath);
    }
  } else {
    db = createDatabase(dbPath);
  }
  try {
    await withTransaction(db, async (tx) => {
      if (tx.dialect === "postgres") {
        await tx.exec("SELECT pg_advisory_xact_lock(hashtext($1))", ["ninecube:initial-seed"]);
      }
      const existingTenant = await tx.prepare("SELECT id FROM tenants WHERE id = 'ten_dhaka_thread'").get();
      if (!existingTenant) {
        await seedTenantWorkspace(tx, {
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
    });
  } catch (error) {
    await db.close();
    throw error;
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
    await db.close();
  });

  return { app, db };
}
