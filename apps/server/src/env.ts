import { config } from "dotenv";
import { fileURLToPath } from "node:url";

config({ path: fileURLToPath(new URL("../../../.env", import.meta.url)) });

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable ${name}. Run bun run env:setup.`);
  }
  return value;
}

function requiredUrl(name: string): string {
  const value = requiredEnv(name);
  try {
    new URL(value);
  } catch {
    throw new Error(`${name} must be an absolute URL in .env.`);
  }
  return value;
}

const port = Number(requiredEnv("PORT"));
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535.");
}

const secret = requiredEnv("BETTER_AUTH_SECRET");
if (secret.length < 32) {
  throw new Error("BETTER_AUTH_SECRET must be at least 32 characters long.");
}

export const serverEnv = {
  port,
  authUrl: requiredUrl("BETTER_AUTH_URL"),
  webOrigin: requiredUrl("WEB_ORIGIN"),
  authSecret: secret,
};
