// Gives each integration test file its own throwaway database, so tests never touch real data.
// Set DATABASE_URL to a server where the user can CREATE DATABASE (and CREATE ROLE, for the
// restricted runtime-role tests). Without DATABASE_URL, DB tests are skipped.
import pg from 'pg';
import { randomBytes } from 'node:crypto';
import { createPool } from '../src/db/pool.js';
import { migrate } from '../src/db/migrate.js';
import { grantRuntimeRole } from '../src/db/grant.js';

export const hasDb = Boolean(process.env.DATABASE_URL);
const APP_ROLE = 'zacc_app_test';

/** Runs `fn` with a short-lived admin connection that is always closed, even when `fn` throws. An admin
 * connection left open keeps the test file's process alive forever (the CI "freeze", Dec 2026). */
async function withAdmin(fn) {
  const admin = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await admin.connect();
  try { return await fn(admin); } finally { await admin.end(); }
}

async function dropDatabase(name) {
  await withAdmin((a) => a.query(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`));
}

/** The restricted test login. Test files run side by side, and on a brand-new server (every CI run) several of
 * them try to create it at the same moment: "IF NOT EXISTS" can't see a login another file is still creating,
 * so the loser gets a duplicate-key error. Catching that inside the block makes the race harmless. */
async function ensureAppRole(admin) {
  await admin.query(`DO $$ BEGIN
    IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = '${APP_ROLE}') THEN
      CREATE ROLE ${APP_ROLE} LOGIN PASSWORD '${APP_ROLE}';
    END IF;
  EXCEPTION WHEN duplicate_object OR unique_violation THEN
    NULL; -- another test file created it first
  END $$`);
}

export async function freshDatabase({ withAppRole = false } = {}) {
  const base = new URL(process.env.DATABASE_URL);
  const name = `zacc_test_${randomBytes(4).toString('hex')}`;
  await withAdmin(async (admin) => {
    await admin.query(`CREATE DATABASE ${name}`);
    if (withAppRole) await ensureAppRole(admin);
  });
  const url = new URL(base); url.pathname = `/${name}`;
  const pool = createPool(url.toString());
  let appPool = null;
  try {
    await migrate(pool);
    if (withAppRole) {
      await grantRuntimeRole(pool, APP_ROLE);
      const appUrl = new URL(url); appUrl.username = APP_ROLE; appUrl.password = APP_ROLE;
      appPool = createPool(appUrl.toString());
    }
  } catch (err) {
    // Close what was opened so the file fails at once instead of hanging, then clean up.
    if (appPool) await appPool.end();
    await pool.end();
    await dropDatabase(name).catch(() => {});
    throw err;
  }
  return {
    pool,
    appPool,
    url: url.toString(),
    async drop() {
      if (appPool) await appPool.end();
      await pool.end();
      await dropDatabase(name);
    },
  };
}

/** An empty database (no tables), e.g. to restore a backup into. */
export async function emptyDatabase() {
  const base = new URL(process.env.DATABASE_URL);
  const name = `zacc_test_${randomBytes(4).toString('hex')}`;
  await withAdmin((admin) => admin.query(`CREATE DATABASE ${name}`));
  const url = new URL(base); url.pathname = `/${name}`;
  return { url: url.toString(), drop: () => dropDatabase(name) };
}
