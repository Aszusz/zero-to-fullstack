import { seedTodos } from "./todos/seed";

export async function seedFeatures(userIds: ReadonlyMap<string, string>) {
  await seedTodos(userIds);
}
