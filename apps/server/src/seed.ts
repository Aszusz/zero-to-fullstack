import { client } from "@zero-to-fullstack/db";
import { seedFeatures } from "./features/seed";
import { seedDemoUsers } from "./seed/demoUsers";

try {
  const userIds = await seedDemoUsers();
  await seedFeatures(userIds);
} finally {
  await client.end();
}
