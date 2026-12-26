import { Button } from "../ui/Button";
import { Checkbox } from "../ui/Checkbox";
import type { Todo } from "@zero-to-fullstack/contracts";

type TodoItemProps = {
  task: Todo;
  onToggle: () => void;
  onRemove: () => void;
};

function TodoItem({ task, onToggle, onRemove }: TodoItemProps) {
  return (
    <div className="flex min-h-13.5 items-center gap-3 rounded-box border border-base-300 bg-base-100 px-4 py-1">
      <Checkbox
        aria-label={`${task.completed ? "Mark as active" : "Mark as done"}: ${task.text}`}
        checked={task.completed}
        onChange={onToggle}
      />
      <span
        className={`min-w-0 flex-1 translate-y-px text-sm ${
          task.completed ? "text-secondary line-through" : "text-base-content"
        }`}
      >
        {task.text}
      </span>
      <Button
        aria-label={`Remove ${task.text}`}
        className="grid size-11 shrink-0 place-items-center text-secondary hover:text-error"
        onClick={onRemove}
        variant="ghost"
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
      </Button>
    </div>
  );
}

export { TodoItem };
export type { TodoItemProps };
