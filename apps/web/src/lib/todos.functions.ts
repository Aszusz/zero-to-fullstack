import { createServerFn } from "@tanstack/react-start";
import { readTodos } from "./todos.server";

export const getTodos = createServerFn({ method: "GET" }).handler(() => readTodos());
