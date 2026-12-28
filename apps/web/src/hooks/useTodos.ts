import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Todo } from "@zero-to-fullstack/contracts";
import { orpc } from "../lib/orpc";

export type Filter = "all" | "active" | "done";

type UseTodosResult = {
  tasks: Todo[];
  filter: Filter;
  setFilter: (filter: Filter) => void;
  completedCount: number;
  visibleTasks: Todo[];
  addTask: (title: string) => void;
  toggleTask: (id: string) => void;
  removeTask: (id: string) => void;
  isLoading: boolean;
  loadError: Error | null;
  mutationError: Error | null;
  retry: () => void;
};

export function useTodos(
  filter: Filter,
  setFilter: (filter: Filter) => void,
  initialTasks: Todo[],
  userId: string,
): UseTodosResult {
  const queryClient = useQueryClient();
  const userTodosKey = [...orpc.todos.list.key(), userId];
  const todosQuery = useQuery({
    ...orpc.todos.list.queryOptions({ input: {} }),
    queryKey: userTodosKey,
    initialData: initialTasks,
    staleTime: 30_000,
  });

  function invalidateTodos() {
    return queryClient.invalidateQueries({ queryKey: userTodosKey });
  }

  const createTodo = useMutation(orpc.todos.create.mutationOptions({ onSuccess: invalidateTodos }));
  const updateTodo = useMutation(orpc.todos.update.mutationOptions({ onSuccess: invalidateTodos }));
  const deleteTodo = useMutation(orpc.todos.remove.mutationOptions({ onSuccess: invalidateTodos }));

  const tasks = todosQuery.data ?? [];
  const completedCount = tasks.filter((task) => task.completed).length;
  const visibleTasks = tasks.filter((task) => {
    if (filter === "active") return !task.completed;
    if (filter === "done") return task.completed;
    return true;
  });

  function addTask(title: string) {
    const text = title.trim();
    if (!text) return;

    createTodo.mutate({ text });
    if (filter === "done") setFilter("active");
  }

  function toggleTask(id: string) {
    const task = tasks.find((candidate) => candidate.id === id);
    if (!task) return;

    updateTodo.mutate({ id, completed: !task.completed });
  }

  function removeTask(id: string) {
    deleteTodo.mutate({ id });
  }

  return {
    tasks,
    filter,
    setFilter,
    completedCount,
    visibleTasks,
    addTask,
    toggleTask,
    removeTask,
    isLoading: todosQuery.isPending,
    loadError: todosQuery.error,
    mutationError: createTodo.error ?? updateTodo.error ?? deleteTodo.error,
    retry: () => {
      void todosQuery.refetch();
    },
  };
}
