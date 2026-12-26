import { db, todos } from "@zero-to-fullstack/db";

const demoTodos = [
  {
    email: "alice@example.test",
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
    email: "bob@example.test",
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

export async function seedTodos(userIds: ReadonlyMap<string, string>) {
  for (const demoUser of demoTodos) {
    const userId = userIds.get(demoUser.email);
    if (!userId) throw new Error(`Missing demo account ${demoUser.email}.`);

    await db
      .insert(todos)
      .values(demoUser.todos.map((todo) => ({ ...todo, userId })))
      .onConflictDoNothing({ target: todos.id });

    console.log(`Seeded demo todos for ${demoUser.email}.`);
  }
}
