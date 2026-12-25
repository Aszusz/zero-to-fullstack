import { useRef, useState } from "react";

export type Task = {
  id: number;
  title: string;
  completed: boolean;
};

export type Filter = "all" | "active" | "done";

const initialTasks: Task[] = [
  { id: 1, title: "Design the dashboard", completed: true },
  { id: 2, title: "Write unit tests", completed: false },
  { id: 3, title: "Record the tutorial", completed: false },
];

export function useTodos() {
  const [tasks, setTasks] = useState(initialTasks);
  const [filter, setFilter] = useState<Filter>("all");
  const nextTaskId = useRef(4);

  const completedCount = tasks.filter((task) => task.completed).length;
  const visibleTasks = tasks.filter((task) => {
    if (filter === "active") return !task.completed;
    if (filter === "done") return task.completed;
    return true;
  });

  function addTask(title: string) {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    setTasks((currentTasks) => [
      ...currentTasks,
      { id: nextTaskId.current++, title: trimmedTitle, completed: false },
    ]);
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

  return {
    tasks,
    filter,
    setFilter,
    completedCount,
    visibleTasks,
    addTask,
    toggleTask,
    removeTask,
  };
}
