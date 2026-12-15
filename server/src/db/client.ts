import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { PGlite } from '@electric-sql/pglite';
import { drizzle as drizzleNodePg, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { migrate as migrateNodePg } from 'drizzle-orm/node-postgres/migrator';
import { drizzle as drizzlePglite, type PgliteDatabase } from 'drizzle-orm/pglite';
import { migrate as migratePglite } from 'drizzle-orm/pglite/migrator';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import * as schema from './schema.js';

// Postgres everywhere, two ways to reach it:
//   postgres://… / postgresql://…  → a real server (Neon in production), via node-postgres
//   pglite:<dir>                    → PGlite (Postgres compiled to WASM) persisted to <dir>, for local dev
//   :memory:                        → throwaway in-memory PGlite, for tests
// PGlite needs no install or account, yet runs the exact same SQL as Neon.
export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;

export interface Connection {
  db: Database;
  /** Applies any pending migrations from server/drizzle (idempotent). */
  migrate: () => Promise<void>;
}

// Resolves to server/drizzle from both src/db (tsx) and dist/db (built).
const MIGRATIONS_FOLDER = fileURLToPath(new URL('../../drizzle', import.meta.url));

export function isPostgresUrl(url: string): boolean {
  return /^postgres(ql)?:\/\//.test(url);
}

export function isSupportedDatabaseUrl(url: string): boolean {
  return isPostgresUrl(url) || url === ':memory:' || url.startsWith('pglite:');
}

export function connect(url: string): Connection {
  if (isPostgresUrl(url)) {
    const pool = new pg.Pool({ connectionString: url, max: 5 });
    // Neon closes idle connections; without a listener that surfaces as an
    // unhandled 'error' event and crashes the process. The pool replaces the
    // dropped client on the next query.
    pool.on('error', (err) => console.error('Postgres pool error:', err.message));
    const db = drizzleNodePg(pool, { schema });
    return {
      db: db as unknown as Database,
      migrate: () => migrateNodePg(db as NodePgDatabase<typeof schema>, { migrationsFolder: MIGRATIONS_FOLDER }),
    };
  }

  if (url === ':memory:' || url.startsWith('pglite:')) {
    const client = url === ':memory:' ? new PGlite() : new PGlite(url.slice('pglite:'.length));
    const db = drizzlePglite(client, { schema });
    return {
      db: db as unknown as Database,
      migrate: () => migratePglite(db as PgliteDatabase<typeof schema>, { migrationsFolder: MIGRATIONS_FOLDER }),
    };
  }

  throw new Error(
    `Unsupported DATABASE_URL "${url}": use a postgres:// URL (e.g. Neon), pglite:<dir> for local dev, or :memory:`,
  );
}

export function createDb(url: string): Database {
  return connect(url).db;
}
