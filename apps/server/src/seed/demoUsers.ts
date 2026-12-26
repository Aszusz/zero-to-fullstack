import { eq } from "drizzle-orm";
import { authUser, db } from "@zero-to-fullstack/db";
import { auth } from "../auth";

const demoUsers = [
  { name: "Alice Demo", email: "alice@example.test", password: "password123" },
  { name: "Bob Demo", email: "bob@example.test", password: "password123" },
];

export async function seedDemoUsers() {
  const userIds = new Map<string, string>();

  for (const demoUser of demoUsers) {
    const [existingUser] = await db
      .select({ id: authUser.id })
      .from(authUser)
      .where(eq(authUser.email, demoUser.email))
      .limit(1);

    const userId =
      existingUser?.id ??
      (
        await auth.api.signUpEmail({
          body: {
            name: demoUser.name,
            email: demoUser.email,
            password: demoUser.password,
          },
        })
      ).user.id;

    userIds.set(demoUser.email, userId);
    console.log(`Seeded demo account ${demoUser.email}.`);
  }

  return userIds;
}
