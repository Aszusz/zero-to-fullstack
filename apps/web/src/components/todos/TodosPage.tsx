import { useNavigate, useSearch } from "@tanstack/react-router";
import { Button } from "../ui/Button";
import { List } from "../ui/List";
import { ProgressBar } from "../ui/ProgressBar";
import { SegmentedControl } from "../ui/SegmentedControl";
import { useTodos } from "../../hooks/useTodos";
import type { Filter } from "../../hooks/useTodos";
import type { Todo } from "@zero-to-fullstack/contracts";
import { TodoForm } from "./TodoForm";
import { TodoItem } from "./TodoItem";

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "done", label: "Done" },
];

export function TodosPage({ initialTasks, userId }: { initialTasks: Todo[]; userId: string }) {
  const { filter } = useSearch({ from: "/_protected/todos" });
  const navigate = useNavigate({ from: "/todos" });
  const setFilter = (nextFilter: Filter) => {
    void navigate({
      search: (previous) => ({ ...previous, filter: nextFilter }),
    });
  };
  const {
    tasks,
    completedCount,
    visibleTasks,
    addTask,
    toggleTask,
    removeTask,
    isLoading,
    loadError,
    mutationError,
    retry,
  } = useTodos(filter, setFilter, initialTasks, userId);

  const emptyState = isLoading ? (
    <li className="rounded-box border border-base-300 bg-base-100 px-4 py-7 text-center text-sm text-secondary">
      Loading tasks…
    </li>
  ) : loadError ? (
    <li
      className="rounded-box border border-error/30 bg-base-100 px-4 py-5 text-center text-sm text-error"
      role="alert"
    >
      <p>Couldn’t load tasks. {loadError.message}</p>
      <Button className="mt-3" onClick={retry} type="button" variant="ghost">
        Try again
      </Button>
    </li>
  ) : (
    <li className="rounded-box border border-base-300 bg-base-100 px-4 py-7 text-center text-sm text-secondary">
      {tasks.length === 0
        ? "No tasks yet. Add one above to get started."
        : `No ${filter === "done" ? "completed" : "active"} tasks.`}
    </li>
  );

  return (
    <main className="mx-auto w-full max-w-160 px-6 pb-12 pt-8">
      <h1 className="text-3xl leading-tight font-bold tracking-tight">My Tasks</h1>
      <TodoForm onAdd={addTask} />

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-xs text-secondary">
          {completedCount} of {tasks.length} done
        </p>
        <SegmentedControl
          aria-label="Filter tasks"
          className="w-62"
          onValueChange={setFilter}
          options={filters}
          value={filter}
        />
      </div>

      <ProgressBar
        aria-label="Task completion"
        className="mt-4"
        max={tasks.length || 1}
        value={completedCount}
      />

      <List
        className="mt-5 space-y-2"
        emptyState={emptyState}
        getKey={(task) => task.id}
        items={isLoading || loadError ? [] : visibleTasks}
        renderItem={(task) => (
          <TodoItem
            onRemove={() => removeTask(task.id)}
            onToggle={() => toggleTask(task.id)}
            task={task}
          />
        )}
      />

      {mutationError && (
        <p className="mt-3 text-sm text-error" role="alert">
          Couldn’t save that change. {mutationError.message}
        </p>
      )}
    </main>
  );
}
