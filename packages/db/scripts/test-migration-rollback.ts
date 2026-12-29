import { randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "dotenv";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";

config({ path: fileURLToPath(new URL("../../../.env", import.meta.url)) });

const databaseUrl = process.env.TEST_DATABASE_URL?.trim();
if (!databaseUrl) {
  throw new Error("Missing TEST_DATABASE_URL in .env. Run bun run env:setup first.");
}

const ensureDatabase = spawnSync(process.execPath, ["run", "src/ensure-database.ts"], {
  cwd: fileURLToPath(new URL("../", import.meta.url)),
  env: { ...process.env, DATABASE_URL: databaseUrl },
  stdio: "inherit",
});
if (ensureDatabase.error) throw ensureDatabase.error;
if (ensureDatabase.status !== 0) process.exit(ensureDatabase.status ?? 1);

const suffix = randomBytes(8).toString("hex");
const schema = `migration_rollback_test_${suffix}`;
const firstTable = `must_rollback_${suffix}`;
const secondTable = `also_must_rollback_${suffix}`;
const migrationsFolder = await mkdtemp(join(tmpdir(), "drizzle-migration-rollback-"));
const client = postgres(databaseUrl, { max: 1 });

try {
  await mkdir(join(migrationsFolder, "meta"));
  const firstWhen = Date.now();
  const journal = {
    version: "7",
    dialect: "postgresql",
    entries: [
      { idx: 0, version: "7", when: firstWhen, tag: "0000_create_probe", breakpoints: true },
      {
        idx: 1,
        version: "7",
        when: firstWhen + 1,
        tag: "0001_fail_after_create",
        breakpoints: true,
      },
    ],
  };
  await writeFile(join(migrationsFolder, "meta", "_journal.json"), JSON.stringify(journal));
  await writeFile(
    join(migrationsFolder, "0000_create_probe.sql"),
    `CREATE TABLE "${schema}"."${firstTable}" (id integer);`,
  );
  await writeFile(
    join(migrationsFolder, "0001_fail_after_create.sql"),
    `CREATE TABLE "${schema}"."${secondTable}" (id integer);\n--> statement-breakpoint\nTHIS IS NOT VALID SQL;`,
  );

  let migrationFailed = false;
  try {
    await migrate(drizzle(client), { migrationsFolder, migrationsSchema: schema });
  } catch {
    migrationFailed = true;
  }

  if (!migrationFailed) {
    throw new Error("Expected the deliberately invalid migration to fail.");
  }

  const probes = await client`
    SELECT
      to_regclass(${`${schema}.${firstTable}`}) AS first_table,
      to_regclass(${`${schema}.${secondTable}`}) AS second_table
  `;
  const migrationRows = await client.unsafe(
    `SELECT count(*)::int AS count FROM "${schema}"."__drizzle_migrations"`,
  );

  if (
    probes[0]?.first_table !== null ||
    probes[0]?.second_table !== null ||
    Number(migrationRows[0]?.count) !== 0
  ) {
    throw new Error(
      "A failed PostgreSQL migration left schema changes or migration records behind.",
    );
  }

  console.log("Failed PostgreSQL migration rolled back all pending changes.");
} finally {
  await client`SET client_min_messages TO warning`;
  await client.unsafe(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
  await client.end();
  await rm(migrationsFolder, { recursive: true, force: true });
}
