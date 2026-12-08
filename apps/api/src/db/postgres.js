import { Pool, types } from "pg";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const migrationsDir = path.resolve(__dirname, "../../../../db/migrations");

types.setTypeParser(20, Number);
types.setTypeParser(1700, Number);

function toPostgresPlaceholders(sql) {
  let index = 0;
  let result = "";
  let quote = null;
  let lineComment = false;
  let blockComment = false;

  for (let i = 0; i < sql.length; i += 1) {
    const char = sql[i];
    const next = sql[i + 1];

    if (lineComment) {
      result += char;
      if (char === "\n") lineComment = false;
      continue;
    }

    if (blockComment) {
      result += char;
      if (char === "*" && next === "/") {
        result += next;
        i += 1;
        blockComment = false;
      }
      continue;
    }

    if (quote) {
      result += char;
      if (char === quote && next === quote) {
        result += next;
        i += 1;
      } else if (char === quote) {
        quote = null;
      }
      continue;
    }

    if (char === "-" && next === "-") {
      result += char + next;
      i += 1;
      lineComment = true;
    } else if (char === "/" && next === "*") {
      result += char + next;
      i += 1;
      blockComment = true;
    } else if (char === "'" || char === '"') {
      quote = char;
      result += char;
    } else if (char === "?") {
      index += 1;
      result += `$${index}`;
    } else {
      result += char;
    }
  }

  return result;
}

function normalizeRow(row) {
  if (!row) return row;

  return Object.fromEntries(Object.entries(row).map(([key, value]) => {
    if (value instanceof Date) return [key, value.toISOString()];
    if (typeof value === "boolean") return [key, value ? 1 : 0];
    if (value !== null && typeof value === "object") return [key, JSON.stringify(value)];
    return [key, value];
  }));
}

const TRANSIENT_PG_CODES = new Set([
  "ECONNRESET",
  "EPIPE",
  "ETIMEDOUT",
  "ECONNREFUSED",
  "57P01",
  "57P02",
  "57P03",
  "08006",
  "08003",
  "08000"
]);

export function isTransientPostgresError(error) {
  if (!error) return false;
  if (TRANSIENT_PG_CODES.has(error.code)) return true;
  const msg = String(error.message || "").toLowerCase();
  return (
    msg.includes("econnreset") ||
    msg.includes("connection terminated") ||
    msg.includes("socket hang up") ||
    msg.includes("epipe") ||
    msg.includes("etimedout") ||
    msg.includes("connection error")
  );
}

class PostgresDatabase {
  constructor(pool, client = null) {
    this.pool = pool;
    this.client = client;
    this.dialect = "postgres";
  }

  async _runWithRetry(fn) {
    try {
      return await fn();
    } catch (error) {
      if (!this.client && isTransientPostgresError(error)) {
        await new Promise((resolve) => setTimeout(resolve, 60));
        return fn();
      }
      throw error;
    }
  }

  prepare(sql) {
    const queryText = toPostgresPlaceholders(sql);
    const query = async (params) => {
      const bound = params.map((value) => (value === undefined ? null : value));
      return this._runWithRetry(() => (this.client || this.pool).query(queryText, bound));
    };

    return {
      get: async (...params) => {
        const result = await query(params);
        return normalizeRow(result.rows[0]);
      },
      all: async (...params) => {
        const result = await query(params);
        return result.rows.map(normalizeRow);
      },
      run: async (...params) => {
        const result = await query(params);
        return { changes: result.rowCount || 0 };
      }
    };
  }

  async exec(sql, params = []) {
    return this._runWithRetry(() => (this.client || this.pool).query(sql, params));
  }

  async transaction(callback) {
    let client;
    let began = false;
    try {
      client = await this.pool.connect();
      await client.query("BEGIN");
      began = true;
    } catch (error) {
      if (client) client.release(true);
      if (!isTransientPostgresError(error)) throw error;
      await new Promise((resolve) => setTimeout(resolve, 60));
      client = await this.pool.connect();
      await client.query("BEGIN");
      began = true;
    }

    const transactionDb = new PostgresDatabase(this.pool, client);
    let brokenClient = false;

    try {
      const result = await callback(transactionDb);
      await client.query("COMMIT");
      return result;
    } catch (error) {
      if (isTransientPostgresError(error)) {
        brokenClient = true;
      }
      if (began && !brokenClient) {
        try {
          await client.query("ROLLBACK");
        } catch (rollbackError) {
          if (isTransientPostgresError(rollbackError)) brokenClient = true;
          error.rollbackError = rollbackError;
        }
      }
      throw error;
    } finally {
      client.release(brokenClient);
    }
  }

  async close() {
    if (!this.client) await this.pool.end();
  }
}

async function applyMigrations(pool) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", ["ninecube:schema"]);
    await client.query(`
      CREATE TABLE IF NOT EXISTS ninecube_schema_migrations (
        name TEXT PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    const migrationFiles = (await fs.readdir(migrationsDir))
      .filter((name) => /^\d+_.+\.sql$/.test(name))
      .sort();

    for (const name of migrationFiles) {
      const applied = await client.query(
        "SELECT 1 FROM ninecube_schema_migrations WHERE name = $1",
        [name]
      );
      if (applied.rowCount > 0) continue;

      const migration = await fs.readFile(path.join(migrationsDir, name), "utf8");
      await client.query(migration);
      await client.query("INSERT INTO ninecube_schema_migrations (name) VALUES ($1)", [name]);
    }

    await client.query("COMMIT");
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
      error.rollbackError = rollbackError;
    }
    throw error;
  } finally {
    client.release();
  }
}

export async function createPostgresDatabase(connectionString) {
  const migrationConnectionString = process.env.DATABASE_URL_UNPOOLED || connectionString;
  if (new URL(migrationConnectionString).hostname.includes("-pooler.")) {
    throw new Error("DATABASE_URL_UNPOOLED must use Neon's direct, non-pooled connection for schema migrations.");
  }

  const pool = new Pool({
    connectionString,
    max: 5,
    keepAlive: true,
    keepAliveInitialDelayMillis: 10000,
    connectionTimeoutMillis: 10000,
    idleTimeoutMillis: 10000
  });
  pool.on("error", (err) => {
    console.warn("[NineCube PG Pool] Idle client reset:", err?.message || err);
  });
  const db = new PostgresDatabase(pool);

  try {
    await pool.query("SELECT 1");
    const migrationPool = migrationConnectionString === connectionString
      ? pool
      : new Pool({
        connectionString: migrationConnectionString,
        max: 1,
        keepAlive: true,
        connectionTimeoutMillis: 10000,
        idleTimeoutMillis: 10000
      });
    try {
      await applyMigrations(migrationPool);
    } finally {
      if (migrationPool !== pool) await migrationPool.end();
    }
    return db;
  } catch (error) {
    await pool.end();
    throw error;
  }
}

export { toPostgresPlaceholders };
