import { implement, ORPCError } from "@orpc/server";
import { todoContract, type Todo } from "@zero-to-fullstack/contracts";

const os = implement(todoContract);
const todos = new Map<string, Todo>();

export const todosRouter = os.router({
  list: os.list.handler(({ input }) => {
    const matchingTodos = [...todos.values()];
    return input.completed === undefined
      ? matchingTodos
      : matchingTodos.filter((todo) => todo.completed === input.completed);
  }),

  create: os.create.handler(({ input }) => {
    const todo: Todo = {
      id: crypto.randomUUID(),
      text: input.text,
      completed: false,
    };
    todos.set(todo.id, todo);
    return todo;
  }),

  update: os.update.handler(({ input }) => {
    const todo = todos.get(input.id);
    if (!todo) {
      throw new ORPCError("NOT_FOUND", { message: `Todo ${input.id} was not found` });
    }

    const updatedTodo: Todo = {
      ...todo,
      ...(input.text === undefined ? {} : { text: input.text }),
      ...(input.completed === undefined ? {} : { completed: input.completed }),
    };
    todos.set(updatedTodo.id, updatedTodo);
    return updatedTodo;
  }),

  remove: os.remove.handler(({ input }) => {
    if (!todos.delete(input.id)) {
      throw new ORPCError("NOT_FOUND", { message: `Todo ${input.id} was not found` });
    }
  }),
});
