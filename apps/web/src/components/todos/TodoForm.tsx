import { useState, type SubmitEvent } from "react";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";

type TodoFormProps = {
  onAdd: (title: string) => void;
};

function TodoForm({ onAdd }: TodoFormProps) {
  const [draft, setDraft] = useState("");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = draft.trim();
    if (!title) return;

    onAdd(title);
    setDraft("");
  }

  return (
    <form className="mt-6 flex items-stretch gap-3" onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor="new-task">
        What needs to be done?
      </label>
      <Input
        autoComplete="off"
        autoFocus
        id="new-task"
        onChange={(event) => setDraft(event.target.value)}
        placeholder="What needs to be done?"
        value={draft}
      />
      <Button
        className="h-11 shrink-0 px-4 text-sm font-semibold"
        disabled={!draft.trim()}
        type="submit"
      >
        + Add
      </Button>
    </form>
  );
}

export { TodoForm };
export type { TodoFormProps };
