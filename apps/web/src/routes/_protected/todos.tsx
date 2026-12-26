import { createFileRoute } from "@tanstack/react-router";
import { TodosPage } from "../../components/todos/TodosPage";
import type { Filter } from "../../hooks/useTodos";

function isFilter(value: unknown): value is Filter {
  return value === "all" || value === "active" || value === "done";
}

export const Route = createFileRoute("/_protected/todos")({
  validateSearch: (search: Record<string, unknown>) => ({
    filter: isFilter(search.filter) ? search.filter : "all",
  }),
  component: TodosPage,
});
