import { createFileRoute } from "@tanstack/react-router";
import { TodosPage } from "../../components/todos/TodosPage";
import { getTodos } from "../../lib/todos.functions";
import { orpc } from "../../lib/orpc";
import type { Filter } from "../../hooks/useTodos";

function isFilter(value: unknown): value is Filter {
  return value === "all" || value === "active" || value === "done";
}

export const Route = createFileRoute("/_protected/todos")({
  validateSearch: (search: Record<string, unknown>) => ({
    filter: isFilter(search.filter) ? search.filter : "all",
  }),
  loader: async ({ context }) => {
    const tasks = await getTodos();
    const userId = context.session.user.id;
    context.queryClient.setQueryData([...orpc.todos.list.key(), userId], tasks);
    return { tasks, userId };
  },
  component: TodosRoute,
});

// eslint-disable-next-line react/only-export-components
function TodosRoute() {
  const { tasks, userId } = Route.useLoaderData();
  return <TodosPage initialTasks={tasks} userId={userId} />;
}
