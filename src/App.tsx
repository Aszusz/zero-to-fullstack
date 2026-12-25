import { useEffect, useRef, useState, type FormEvent } from "react";

type Task = {
  id: number;
  title: string;
  completed: boolean;
};

type Filter = "all" | "active" | "done";

const initialTasks: Task[] = [
  { id: 1, title: "Design the dashboard", completed: true },
  { id: 2, title: "Write unit tests", completed: false },
  { id: 3, title: "Record the tutorial", completed: false },
];

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "done", label: "Done" },
];

function App() {
  const [tasks, setTasks] = useState(initialTasks);
  const [filter, setFilter] = useState<Filter>("all");
  const [draft, setDraft] = useState("");
  const nextTaskId = useRef(4);

  useEffect(() => {
    const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
    const syncColorScheme = () => {
      document.documentElement.classList.toggle("dark", colorScheme.matches);
    };

    syncColorScheme();
    colorScheme.addEventListener("change", syncColorScheme);
    return () => colorScheme.removeEventListener("change", syncColorScheme);
  }, []);

  const completedCount = tasks.filter((task) => task.completed).length;
  const progress = tasks.length === 0 ? 0 : (completedCount / tasks.length) * 100;
  const visibleTasks = tasks.filter((task) => {
    if (filter === "active") return !task.completed;
    if (filter === "done") return task.completed;
    return true;
  });

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = draft.trim();
    if (!title) return;

    setTasks((currentTasks) => [
      ...currentTasks,
      { id: nextTaskId.current++, title, completed: false },
    ]);
    setDraft("");
    if (filter === "done") setFilter("active");
  }

  function toggleTask(id: number) {
    setTasks((currentTasks) =>
      currentTasks.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task)),
    );
  }

  function removeTask(id: number) {
    setTasks((currentTasks) => currentTasks.filter((task) => task.id !== id));
  }

  return (
    <main className="min-h-screen bg-neutral font-sans text-base-content transition-colors">
      <div className="mx-auto w-full max-w-160 px-6 pb-12 pt-5 sm:px-6">
        <h1 className="text-3xl leading-tight font-bold tracking-tight">My Tasks</h1>

        <form className="mt-6 flex items-stretch gap-3" onSubmit={addTask}>
          <label className="sr-only" htmlFor="new-task">
            What needs to be done?
          </label>
          <input
            autoComplete="off"
            className="h-11 min-w-0 flex-1 cursor-text rounded-field border border-base-300 bg-neutral px-3.5 text-sm text-base-content outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            id="new-task"
            onChange={(event) => setDraft(event.target.value)}
            placeholder="What needs to be done?"
            value={draft}
          />
          <button
            className="h-11 shrink-0 cursor-pointer rounded-field bg-primary px-4 text-sm font-semibold text-primary-content shadow-sm transition hover:brightness-105 active:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:brightness-100"
            disabled={!draft.trim()}
            type="submit"
          >
            + Add
          </button>
        </form>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p aria-live="polite" className="text-xs text-secondary">
            {completedCount} of {tasks.length} done
          </p>
          <div
            aria-label="Filter tasks"
            className="grid w-62 max-w-full grid-cols-3 rounded-field bg-base-200 p-0.5"
            role="group"
          >
            {filters.map((option) => {
              const selected = filter === option.value;
              return (
                <button
                  aria-pressed={selected}
                  className={`h-11 cursor-pointer rounded-[5px] px-2 text-xs transition-colors focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-primary ${
                    selected
                      ? "bg-base-100 font-semibold text-base-content shadow-sm"
                      : "text-secondary hover:text-base-content"
                  }`}
                  key={option.value}
                  onClick={() => setFilter(option.value)}
                  type="button"
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          aria-label="Task completion"
          aria-valuemax={tasks.length || 1}
          aria-valuemin={0}
          aria-valuenow={completedCount}
          className="mt-4 h-1.5 overflow-hidden rounded-full bg-base-200"
          role="progressbar"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <ul className="mt-5 space-y-2">
          {visibleTasks.length > 0 ? (
            visibleTasks.map((task) => (
              <li
                className="flex min-h-13.5 items-center gap-3 rounded-box border border-base-300 bg-base-100 px-4 py-1"
                key={task.id}
              >
                <label className="relative grid size-11 shrink-0 cursor-pointer place-items-center">
                  <input
                    aria-label={`${task.completed ? "Mark as active" : "Mark as done"}: ${task.title}`}
                    checked={task.completed}
                    className="peer size-5 cursor-pointer appearance-none rounded-[5px] border-[1.5px] border-secondary bg-transparent transition-colors checked:border-primary checked:bg-primary hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    onChange={() => toggleTask(task.id)}
                    type="checkbox"
                  />
                  <svg
                    aria-hidden="true"
                    className="pointer-events-none absolute size-3.5 text-primary-content opacity-0 transition-opacity peer-checked:opacity-100"
                    fill="none"
                    viewBox="0 0 16 16"
                  >
                    <path
                      d="m3.5 8 3 3 6-6"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                    />
                  </svg>
                </label>
                <span
                  className={`min-w-0 flex-1 translate-y-px text-sm ${
                    task.completed ? "text-secondary line-through" : "text-base-content"
                  }`}
                >
                  {task.title}
                </span>
                <button
                  aria-label={`Remove ${task.title}`}
                  className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-field text-secondary transition hover:bg-base-200 hover:text-error focus-visible:outline-2 focus-visible:outline-primary"
                  onClick={() => removeTask(task.id)}
                  type="button"
                >
                  <svg aria-hidden="true" className="size-5" fill="none" viewBox="0 0 24 24">
                    <path
                      d="M4.5 7h15M9 7V4.75h6V7m2.5 0-.8 13h-9.4L6.5 7m4 3v6m3-6v6"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.7"
                    />
                  </svg>
                </button>
              </li>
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
