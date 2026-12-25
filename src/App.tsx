import { TodoForm } from "./components/todos/TodoForm";
import { TodoItem } from "./components/todos/TodoItem";
import { ProgressBar } from "./components/ui/ProgressBar";
import { SegmentedControl } from "./components/ui/SegmentedControl";
import { useTheme } from "./hooks/useTheme";
import { useTodos } from "./hooks/useTodos";
import type { Filter } from "./hooks/useTodos";

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "done", label: "Done" },
];

function App() {
  const {
    tasks,
    filter,
    setFilter,
    completedCount,
    visibleTasks,
    addTask,
    toggleTask,
    removeTask,
  } = useTodos();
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
          {visibleTasks.length > 0 ? (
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
      </div>
    </main>
  );
}

export default App;
