import { implement, ORPCError } from "@orpc/server";
import { todoContract } from "@zero-to-fullstack/contracts";
import { db, todos } from "@zero-to-fullstack/db";
import { and, asc, eq } from "drizzle-orm";
import { auth } from "./auth";

type RPCContext = {
  session: Awaited<ReturnType<typeof auth.api.getSession>>;
};

const os = implement(todoContract)
  .$context<RPCContext>()
  .use(({ context, next }) => {
    if (!context.session) {
      throw new ORPCError("UNAUTHORIZED", { message: "Sign in to manage your tasks." });
    }

    return next({ context: { userId: context.session.user.id } });
  });

export const todosRouter = os.router({
  list: os.list.handler(({ input, context }) =>
    db
      .select()
      .from(todos)
      .where(
        and(
          eq(todos.userId, context.userId),
          input.completed === undefined ? undefined : eq(todos.completed, input.completed),
        ),
      )
      .orderBy(asc(todos.createdAt), asc(todos.id)),
  ),

  create: os.create.handler(async ({ input, context }) => {
    const [todo] = await db
      .insert(todos)
      .values({ text: input.text, userId: context.userId })
      .returning();
    return todo;
  }),

  update: os.update.handler(async ({ input, context }) => {
    const changes = {
      ...(input.text === undefined ? {} : { text: input.text }),
      ...(input.completed === undefined ? {} : { completed: input.completed }),
    };
    const ownership = and(eq(todos.id, input.id), eq(todos.userId, context.userId));
    const [todo] =
      Object.keys(changes).length > 0
        ? await db.update(todos).set(changes).where(ownership).returning()
        : await db.select().from(todos).where(ownership).limit(1);

    if (!todo) {
      throw new ORPCError("NOT_FOUND", { message: `Todo ${input.id} was not found` });
    }

    return todo;
  }),

  remove: os.remove.handler(async ({ input, context }) => {
    const deleted = await db
      .delete(todos)
      .where(and(eq(todos.id, input.id), eq(todos.userId, context.userId)))
      .returning({ id: todos.id });
    if (deleted.length === 0) {
      throw new ORPCError("NOT_FOUND", { message: `Todo ${input.id} was not found` });
    }
  }),
});
