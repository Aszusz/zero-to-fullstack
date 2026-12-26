import postgres from "postgres";
import { databaseUrl } from "./env";

const database = new URL(databaseUrl);
const databaseName = decodeURIComponent(database.pathname.slice(1));

if (!databaseName || ["postgres", "template0", "template1"].includes(databaseName)) {
  throw new Error(
    `Refusing to drop protected or unspecified database: ${databaseName || "<empty>"}`,
  );
}

database.pathname = "/postgres";

const client = postgres(database.toString(), { max: 1 });
try {
  console.log(`Dropping database "${databaseName}"...`);
  const quotedDatabaseName = `"${databaseName.replaceAll('"', '""')}"`;
  await client.unsafe(`DROP DATABASE IF EXISTS ${quotedDatabaseName} WITH (FORCE)`);
  console.log(`Dropped database "${databaseName}".`);
} finally {
  await client.end();
}
