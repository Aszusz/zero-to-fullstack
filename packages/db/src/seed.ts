import { eq } from "drizzle-orm";
import { db, client, authUser, todos } from "./index";

const seedUserEmail = process.env.SEED_USER_EMAIL;
const seedTodos = [
  {
    id: "00000000-0000-4000-8000-000000000001",
    text: "Explore the app",
    completed: false,
  },
  {
    id: "00000000-0000-4000-8000-000000000002",
    text: "Create your first todo",
    completed: true,
  },
];

try {
  if (!seedUserEmail) {
    throw new Error(
      "Set SEED_USER_EMAIL to the email address of an existing account before seeding todos.",
    );
  }

  const [user] = await db
    .select({ id: authUser.id })
    .from(authUser)
    .where(eq(authUser.email, seedUserEmail))
    .limit(1);
  if (!user) {
    throw new Error(`No account found for ${seedUserEmail}. Sign up before seeding todos.`);
  }

  await db
    .insert(todos)
    .values(seedTodos.map((todo) => ({ ...todo, userId: user.id })))
    .onConflictDoNothing({ target: todos.id });
  console.log(`Database seeded for ${seedUserEmail}.`);
} finally {
  await client.end();
}
