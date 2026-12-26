import { db, client, todos } from "./index";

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
  await db.insert(todos).values(seedTodos).onConflictDoNothing({ target: todos.id });
  console.log("Database seeded.");
} finally {
  await client.end();
}
