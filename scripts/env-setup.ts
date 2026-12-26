import { randomBytes } from "node:crypto";
import { chmod, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const envPath = fileURLToPath(new URL("../.env", import.meta.url));
const examplePath = fileURLToPath(new URL("../.env.example", import.meta.url));
const requiredKeys = [
  "DATABASE_URL",
  "POSTGRES_DB",
  "POSTGRES_USER",
  "POSTGRES_PASSWORD",
  "BETTER_AUTH_SECRET",
  "BETTER_AUTH_URL",
  "WEB_ORIGIN",
  "PORT",
  "VITE_SERVER_URL",
];

function parseEnvFile(contents: string): Map<string, string> {
  const values = new Map<string, string>();

  for (const line of contents.split(/\r?\n/)) {
    const match = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line);
    if (!match) continue;

    const [, key, rawValue] = match;
    const value =
      rawValue.startsWith('"') && rawValue.endsWith('"')
        ? rawValue.slice(1, -1)
        : rawValue.startsWith("'") && rawValue.endsWith("'")
          ? rawValue.slice(1, -1)
          : rawValue.replace(/\s+#.*$/, "").trim();
    values.set(key, value);
  }

  return values;
}

async function createEnvFile(): Promise<boolean> {
  try {
    await readFile(envPath, "utf8");
    return false;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }

  const example = await readFile(examplePath, "utf8");
  if (!/^BETTER_AUTH_SECRET=.*$/m.test(example)) {
    throw new Error(".env.example must contain a BETTER_AUTH_SECRET entry.");
  }

  const secret = randomBytes(32).toString("base64url");
  const initialEnv = example.replace(/^BETTER_AUTH_SECRET=.*$/m, `BETTER_AUTH_SECRET=${secret}`);
  await writeFile(envPath, initialEnv, { encoding: "utf8", flag: "wx", mode: 0o600 });
  await chmod(envPath, 0o600);
  return true;
}

function requiredValue(values: Map<string, string>, key: string): string {
  const value = values.get(key)?.trim();
  if (!value) throw new Error(`Missing required value for ${key} in .env.`);
  return value;
}

function validateUrl(values: Map<string, string>, key: string): void {
  const value = requiredValue(values, key);
  try {
    new URL(value);
  } catch {
    throw new Error(`${key} must be an absolute URL in .env.`);
  }
}

const created = await createEnvFile();
const values = parseEnvFile(await readFile(envPath, "utf8"));
const missingKeys = requiredKeys.filter((key) => !values.get(key)?.trim());
if (missingKeys.length > 0) {
  throw new Error(`Missing required values in .env: ${missingKeys.join(", ")}`);
}

for (const key of ["BETTER_AUTH_URL", "WEB_ORIGIN", "VITE_SERVER_URL"]) {
  validateUrl(values, key);
}

const databaseUrl = new URL(requiredValue(values, "DATABASE_URL"));
if (
  (databaseUrl.protocol !== "postgres:" && databaseUrl.protocol !== "postgresql:") ||
  !databaseUrl.pathname.slice(1)
) {
  throw new Error("DATABASE_URL must be a PostgreSQL URL with a database name.");
}

const authSecret = requiredValue(values, "BETTER_AUTH_SECRET");
if (authSecret.length < 32) {
  throw new Error("BETTER_AUTH_SECRET must be at least 32 characters long.");
}

const port = Number(requiredValue(values, "PORT"));
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535.");
}

console.log(created ? "Created .env and generated BETTER_AUTH_SECRET." : "Validated .env.");
