import Fastify from "fastify";
import cookie from "@fastify/cookie";
import cors from "@fastify/cors";
import fastifyStatic from "@fastify/static";
import fs from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import { createDatabase, seedNineCubeHqTenant, seedRexylMerchantTenant, seedTenantWorkspace, withTransaction } from "./db/database.js";
import { createPostgresDatabase } from "./db/postgres.js";
import { attachAuth } from "./middleware/auth.js";
import { registerAuthRoutes } from "./routes/auth.js";
import { registerPublicSsrRoutes } from "./routes/public-ssr.js";
import { registerOpsRoutes } from "./routes/ops.js";
import { buildAttentionAlerts, registerExecutiveRoutes } from "./routes/executive.js";
import { registerMerchantRoutes } from "./routes/merchants.js";
import { registerPlatformHqRoutes } from "./routes/platform-hq.js";
import { registerHqAnalyticsRoutes } from "./routes/hq-analytics.js";
import { registerCatalogExtrasRoutes } from "./routes/catalog-extras.js";
import { createEventDispatcher } from "./events/eventBus.js";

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
      await seedNineCubeHqTenant(tx);
      const skipDemoSeed = options.skipDemoSeed ?? process.env.SKIP_DEMO_SEED === "true";
      if (!skipDemoSeed) {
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
        await seedRexylMerchantTenant(tx);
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

  const eventBus = createEventDispatcher(db, {
    buildAttentionAlerts,
    webhookFetch: options.webhookFetch
  });

  app.get("/api/health", async () => ({ ok: true, service: "ninecube-hub-api", runtime: process.version }));

  registerAuthRoutes(app, db, eventBus);
  registerPublicSsrRoutes(app, db, eventBus);
  registerOpsRoutes(app, db, eventBus);
  registerExecutiveRoutes(app, db, eventBus, { webhookFetch: options.webhookFetch });
  registerMerchantRoutes(app, db, eventBus);
  registerPlatformHqRoutes(app, db, eventBus);
  registerHqAnalyticsRoutes(app, db);
  registerCatalogExtrasRoutes(app, db);

  if (options.startEventWorker !== false) {
    eventBus.start();
  }

  const gzipAsync = promisify(zlib.gzip);
  const isCompressibleType = (ct) => {
    const type = String(ct || "").toLowerCase();
    return (
      type.includes("application/json") ||
      type.includes("application/javascript") ||
      type.includes("text/javascript") ||
      type.includes("text/css") ||
      type.includes("text/html") ||
      type.includes("text/plain") ||
      type.includes("text/csv") ||
      type.includes("image/svg+xml")
    );
  };

  app.addHook("onSend", async (req, reply, payload) => {
    if (req.method === "HEAD" || payload == null) return payload;
    if (reply.getHeader("content-encoding")) return payload;
    const acceptEncoding = String(req.headers["accept-encoding"] || "").toLowerCase();
    if (!acceptEncoding.includes("gzip")) return payload;
    const contentType = String(reply.getHeader("content-type") || "").toLowerCase();
    if (contentType.includes("text/event-stream")) return payload;
    if (!isCompressibleType(contentType)) return payload;

    if (typeof payload.pipe === "function") {
      reply.removeHeader("content-length");
      reply.header("Content-Encoding", "gzip");
      reply.header("Vary", "Accept-Encoding");
      return payload.pipe(zlib.createGzip({ level: 6 }));
    }

    const buf = Buffer.isBuffer(payload)
      ? payload
      : typeof payload === "string"
        ? Buffer.from(payload)
        : null;
    if (!buf || buf.length < 1024) return payload;

    const compressed = await gzipAsync(buf, { level: 6 });
    reply.removeHeader("content-length");
    reply.header("Content-Encoding", "gzip");
    reply.header("Vary", "Accept-Encoding");
    return compressed;
  });

  const webDistDir = path.resolve(__dirname, "../../../apps/web/dist");
  const fallbackDistDir = path.resolve(__dirname, "../../web/dist");
  const distDir = fs.existsSync(webDistDir) ? webDistDir : fs.existsSync(fallbackDistDir) ? fallbackDistDir : null;

  if (distDir) {
    app.register(fastifyStatic, {
      root: distDir,
      prefix: "/",
      etag: true,
      lastModified: true,
      setHeaders: (res, filePath) => {
        if (filePath.includes(`${path.sep}assets${path.sep}`) && !filePath.includes(`${path.sep}aistudio${path.sep}`)) {
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        } else if (
          filePath.includes(`${path.sep}images${path.sep}`) ||
          filePath.includes(`${path.sep}aistudio${path.sep}`) ||
          /\.(png|jpg|jpeg|webp|svg|mp4|woff2)$/i.test(filePath)
        ) {
          res.setHeader("Cache-Control", "public, max-age=86400, stale-while-revalidate=604800");
        } else if (filePath.endsWith("index.html")) {
          res.setHeader("Cache-Control", "no-cache");
        }
      }
    });
    app.setNotFoundHandler((req, reply) => {
      if (req.url.startsWith("/api/") || req.url.startsWith("/shop/") || req.url.startsWith("/pay/")) {
        return reply.code(404).send({ error: "Not found" });
      }
      reply.header("Cache-Control", "no-cache");
      return reply.sendFile("index.html");
    });
  }

  app.addHook("onClose", async () => {
    eventBus.stop();
    await db.close();
  });

  return { app, db, eventBus };
}
