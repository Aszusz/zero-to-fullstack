import { oc } from "@orpc/contract";
import * as z from "zod";

const TodoId = z.uuid();
const TodoText = z.string().min(1).max(200);

const TodoSchema = z.object({
  id: TodoId,
  text: TodoText,
  completed: z.boolean(),
});

export type Todo = z.infer<typeof TodoSchema>;

const listTodosContract = oc
  .input(z.object({ completed: z.boolean().optional() }))
  .output(z.array(TodoSchema));

const createTodoContract = oc.input(z.object({ text: TodoText })).output(TodoSchema);

const updateTodoContract = oc
  .input(
    z.object({
      id: TodoId,
      text: TodoText.optional(),
      completed: z.boolean().optional(),
    }),
  )
  .output(TodoSchema);

const removeTodoContract = oc.input(z.object({ id: TodoId })).output(z.void());

export const todoContract = {
  list: listTodosContract,
  create: createTodoContract,
  update: updateTodoContract,
  remove: removeTodoContract,
};
