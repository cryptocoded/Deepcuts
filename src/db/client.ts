import fs from "node:fs";
import path from "node:path";

/** The one query shape the app needs; both drivers below satisfy it. */
export interface Db {
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
}

const SCHEMA_FILE = path.join(process.cwd(), "src", "db", "schema.sql");

async function connect(): Promise<Db> {
  const schema = fs.readFileSync(SCHEMA_FILE, "utf8");
  const url = process.env.DATABASE_URL;

  if (url) {
    const { Pool } = await import("pg");
    const pool = new Pool({ connectionString: url });
    await pool.query(schema);
    return { query: async (sql, params) => (await pool.query(sql, params)).rows };
  }

  // No DATABASE_URL: embedded Postgres on local disk, for development and tests.
  const { PGlite } = await import("@electric-sql/pglite");
  const dir = process.env.PGLITE_DIR ?? path.join(process.cwd(), ".data", "pglite");
  if (dir !== "memory://") fs.mkdirSync(dir, { recursive: true });
  const lite = new PGlite(dir);
  await lite.exec(schema);
  return { query: async (sql, params) => (await lite.query(sql, params)).rows as never };
}

// Survive Next.js dev hot reloads without opening a second connection.
const holder = globalThis as unknown as { __deepcutsDb?: Promise<Db> };

export function getDb(): Promise<Db> {
  if (!holder.__deepcutsDb) {
    const attempt = connect();
    holder.__deepcutsDb = attempt;
    // Don't cache a failed connection: the next request should try again.
    attempt.catch(() => {
      if (holder.__deepcutsDb === attempt) holder.__deepcutsDb = undefined;
    });
  }
  return holder.__deepcutsDb;
}
