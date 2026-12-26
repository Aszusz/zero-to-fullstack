import { config } from "dotenv";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("../", import.meta.url));
config({ path: fileURLToPath(new URL("../.env", import.meta.url)) });

const testDatabaseUrl = process.env.TEST_DATABASE_URL?.trim();
if (!testDatabaseUrl) {
  throw new Error("Missing TEST_DATABASE_URL in .env. Run bun run env:setup.");
}

const mode = process.argv[2];
if (mode !== "push" && mode !== "e2e") {
  throw new Error("Usage: bun run scripts/test-database.ts <push|e2e>");
}

const env = { ...process.env, DATABASE_URL: testDatabaseUrl };
const commands =
  mode === "push" ? [["db:push"]] : [["db:push"], ["bddgen"], ["playwright", "test"]];

for (const args of commands) {
  console.log(`> bun run ${args.join(" ")} (test database)`);
  const result = spawnSync(process.execPath, ["run", ...args], {
    cwd: projectRoot,
    env,
    stdio: "inherit",
  });

  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
