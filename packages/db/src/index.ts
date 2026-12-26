import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "./schema/index";
import { databaseUrl } from "./env";

export { databaseUrl };
export const client = postgres(databaseUrl);
export const db = drizzle(client, { schema });

export * from "./schema/index";
