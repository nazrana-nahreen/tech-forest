import 'server-only';
import { drizzle as drizzleLite, type PgliteDatabase } from 'drizzle-orm/pglite';
import { drizzle as drizzlePg } from 'drizzle-orm/postgres-js';
import { PGlite } from '@electric-sql/pglite';
import postgres from 'postgres';
import { readFileSync } from 'node:fs';
import { PREVIEW_DB, isPreview } from '../preview';
import * as schema from './schema';

export type DB = PgliteDatabase<typeof schema>;

// DATABASE_URL=postgres://... → real Postgres (e.g. Supabase).
// Otherwise an embedded Postgres (PGlite) stored in ./.data/pg — zero setup for local dev.
function create(): DB {
  const url = process.env.DATABASE_URL;
  if (url && /^postgres(ql)?:\/\//.test(url)) {
    // Neon adds channel_binding to the URL; the driver would forward it and the pooler refuses it
    const clean = new URL(url);
    clean.searchParams.delete('channel_binding');
    const client = postgres(clean.toString(), { prepare: false, max: Number(process.env.DATABASE_POOL) || 5 });
    return drizzlePg(client, { schema }) as unknown as DB;
  }
  // `next build` loads this file in several workers at once, and two processes must never open the same
  // PGlite folder. Pages are rendered per request, so the build only needs an empty in-memory database.
  const building = process.env.NEXT_PHASE === 'phase-production-build';
  const client = building ? new PGlite()
    : isPreview ? new PGlite({ loadDataDir: new Blob([readFileSync(PREVIEW_DB)]) })
    : new PGlite(process.env.PGLITE_DIR || './.data/pg');
  return drizzleLite(client, { schema });
}

// one instance per process (survives dev hot-reloads)
const g = globalThis as unknown as { __tfdb?: DB };
export const db: DB = g.__tfdb ?? (g.__tfdb = create());
export { schema };
