import { implement, ORPCError } from "@orpc/server";
import { todoContract } from "@zero-to-fullstack/contracts";
import { db, todos } from "@zero-to-fullstack/db";
import { asc, eq } from "drizzle-orm";

const os = implement(todoContract);

export const todosRouter = os.router({
  list: os.list.handler(({ input }) =>
    db
      .select()
      .from(todos)
      .where(input.completed === undefined ? undefined : eq(todos.completed, input.completed))
      .orderBy(asc(todos.createdAt), asc(todos.id)),
  ),

  create: os.create.handler(async ({ input }) => {
    const [todo] = await db.insert(todos).values({ text: input.text }).returning();
    return todo;
  }),

  update: os.update.handler(async ({ input }) => {
    const changes = {
      ...(input.text === undefined ? {} : { text: input.text }),
      ...(input.completed === undefined ? {} : { completed: input.completed }),
    };
    const [todo] =
      Object.keys(changes).length > 0
        ? await db.update(todos).set(changes).where(eq(todos.id, input.id)).returning()
        : await db.select().from(todos).where(eq(todos.id, input.id)).limit(1);

    if (!todo) {
      throw new ORPCError("NOT_FOUND", { message: `Todo ${input.id} was not found` });
    }

    return todo;
  }),

  remove: os.remove.handler(async ({ input }) => {
    const deleted = await db
      .delete(todos)
      .where(eq(todos.id, input.id))
      .returning({ id: todos.id });
    if (deleted.length === 0) {
      throw new ORPCError("NOT_FOUND", { message: `Todo ${input.id} was not found` });
    }
  }),
});
