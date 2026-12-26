import { eq } from "drizzle-orm";
import { authUser, client, db, todos } from "@zero-to-fullstack/db";
import { auth } from "./auth";

const demoUsers = [
  {
    name: "Alice Demo",
    email: "alice@example.test",
    password: "password123",
    todos: [
      {
        id: "10000000-0000-4000-8000-000000000001",
        text: "Sketch the first feature",
        completed: false,
      },
      {
        id: "10000000-0000-4000-8000-000000000002",
        text: "Review the API contract",
        completed: false,
      },
      {
        id: "10000000-0000-4000-8000-000000000003",
        text: "Draft release notes",
        completed: true,
      },
    ],
  },
  {
    name: "Bob Demo",
    email: "bob@example.test",
    password: "password123",
    todos: [
      {
        id: "20000000-0000-4000-8000-000000000001",
        text: "Set up the local environment",
        completed: false,
      },
      {
        id: "20000000-0000-4000-8000-000000000002",
        text: "Try the demo workflow",
        completed: true,
      },
      {
        id: "20000000-0000-4000-8000-000000000003",
        text: "Write onboarding notes",
        completed: false,
      },
    ],
  },
];

try {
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

    await db
      .insert(todos)
      .values(demoUser.todos.map((todo) => ({ ...todo, userId })))
      .onConflictDoNothing({ target: todos.id });

    console.log(`Seeded demo data for ${demoUser.email}.`);
  }
} finally {
  await client.end();
}
