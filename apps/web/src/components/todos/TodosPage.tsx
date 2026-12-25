import { useNavigate, useSearch } from "@tanstack/react-router";
import { ProgressBar } from "../ui/ProgressBar";
import { SegmentedControl } from "../ui/SegmentedControl";
import { useTheme } from "../../hooks/useTheme";
import { Button } from "../ui/Button";
import { useTodos } from "../../hooks/useTodos";
import type { Filter } from "../../hooks/useTodos";
import { TodoForm } from "./TodoForm";
import { TodoItem } from "./TodoItem";

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "done", label: "Done" },
];

export function TodosPage() {
  const { filter } = useSearch({ from: "/todos" });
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
  } = useTodos(filter, setFilter);
  useTheme();

  return (
    <main className="min-h-screen bg-neutral font-sans text-base-content transition-colors">
      <div className="mx-auto w-full max-w-160 px-6 pb-12 pt-5 sm:px-6">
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

        <ul className="mt-5 space-y-2">
          {isLoading ? (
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
          ) : visibleTasks.length > 0 ? (
            visibleTasks.map((task) => (
              <TodoItem
                key={task.id}
                onRemove={() => removeTask(task.id)}
                onToggle={() => toggleTask(task.id)}
                task={task}
              />
            ))
          ) : (
            <li className="rounded-box border border-base-300 bg-base-100 px-4 py-7 text-center text-sm text-secondary">
              {tasks.length === 0
                ? "No tasks yet. Add one above to get started."
                : `No ${filter === "done" ? "completed" : "active"} tasks.`}
            </li>
          )}
        </ul>

        {mutationError && (
          <p className="mt-3 text-sm text-error" role="alert">
            Couldn’t save that change. {mutationError.message}
          </p>
        )}
      </div>
    </main>
  );
}
