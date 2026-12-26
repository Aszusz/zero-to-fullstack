import postgres from "postgres";
import { databaseUrl } from "./env";

const database = new URL(databaseUrl);
const databaseName = decodeURIComponent(database.pathname.slice(1));
if (!databaseName) {
  throw new Error("DATABASE_URL must include a database name");
}

database.pathname = "/postgres";
const client = postgres(database.toString(), { max: 1 });

try {
  const existing = await client`SELECT 1 FROM pg_database WHERE datname = ${databaseName}`;
  if (existing.length === 0) {
    const quotedDatabaseName = `"${databaseName.replaceAll('"', '""')}"`;
    await client.unsafe(`CREATE DATABASE ${quotedDatabaseName}`);
    console.log(`Created database "${databaseName}".`);
  }
} finally {
  await client.end();
}
