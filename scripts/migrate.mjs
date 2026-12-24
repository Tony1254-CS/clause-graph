import pg from "pg";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const client = new pg.Client({
  connectionString:
    process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/clausegraph",
});
const migrations = [
  "supabase/migrations/20260726120000_human_review_queue.sql",
  "supabase/migrations/20260726130000_background_jobs_queue.sql",
  "supabase/migrations/20260726140000_legal_doc_versioning_and_backups.sql",
  "supabase/migrations/20260726150000_organization_compliance_profile.sql",
  "supabase/migrations/20261215000000_workspace_invitations.sql",
  "supabase/migrations/20261225120000_blind_backtest_and_live_sources.sql",
];
try {
  await client.connect();
  await client.query("SELECT pg_advisory_lock(68493721)");
  const exists = await client.query("SELECT to_regclass('public.profiles') AS name");
  if (!exists.rows[0].name)
    await client.query(await fs.readFile(path.join(root, "docker/init.sql"), "utf8"));
  await client.query(
    "CREATE TABLE IF NOT EXISTS public.schema_migrations(name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())",
  );
  for (const name of migrations) {
    if (
      (await client.query("SELECT 1 FROM public.schema_migrations WHERE name=$1", [name])).rowCount
    )
      continue;
    await client.query("BEGIN");
    try {
      await client.query(await fs.readFile(path.join(root, name), "utf8"));
      await client.query("INSERT INTO public.schema_migrations(name) VALUES($1)", [name]);
      await client.query("COMMIT");
      console.log("Applied", name);
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    }
  }
} catch (e) {
  console.error(
    "Database migration failed:",
    e.message ||
      e.code ||
      "Cannot connect to PostgreSQL. Check DATABASE_URL and start the database.",
  );
  process.exitCode = 1;
} finally {
  await client.end();
}
