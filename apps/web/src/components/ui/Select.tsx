import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "../../lib/utils";

type SelectOption<TValue extends string> = {
  value: TValue;
  label: ReactNode;
};

type SelectVariant = "default" | "ghost";

type SelectProps<TValue extends string> = {
  "aria-label": string;
  className?: string;
  onValueChange: (value: TValue) => void;
  options: readonly SelectOption<TValue>[];
  renderValue?: (option: SelectOption<TValue>) => ReactNode;
  showChevron?: boolean;
  value: TValue;
  variant?: SelectVariant;
};

function Select<TValue extends string>({
  "aria-label": ariaLabel,
  className,
  onValueChange,
  options,
  renderValue,
  showChevron = true,
  value,
  variant = "default",
}: SelectProps<TValue>) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const listboxId = useId();
  const selectedIndex = options.findIndex((option) => option.value === value);
  const selectedOption = options[selectedIndex];

  useEffect(() => {
    if (!isOpen) return;
    optionRefs.current[selectedIndex >= 0 ? selectedIndex : 0]?.focus();
  }, [isOpen, selectedIndex]);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      setIsOpen(false);
      triggerRef.current?.focus();
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        return;
      }

      const currentIndex = optionRefs.current.findIndex(
        (option) => option === document.activeElement,
      );
      const startIndex = currentIndex < 0 ? Math.max(selectedIndex, 0) : currentIndex;
      const nextIndex =
        (startIndex + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length;
      optionRefs.current[nextIndex]?.focus();
      return;
    }

    if (isOpen && (event.key === "Home" || event.key === "End")) {
      event.preventDefault();
      optionRefs.current[event.key === "Home" ? 0 : options.length - 1]?.focus();
    }
  }

  return (
    <div
      className="relative inline-flex"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsOpen(false);
      }}
      onKeyDown={handleKeyDown}
      ref={rootRef}
    >
      <button
        aria-controls={listboxId}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        className={cn(
          "inline-flex h-9 min-w-28 cursor-pointer items-center justify-between gap-2 rounded-field px-3 text-sm font-medium text-base-content transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
          variant === "ghost"
            ? "bg-transparent hover:bg-base-200"
            : "border border-base-300 bg-base-100 shadow-sm hover:border-secondary/50 hover:bg-base-200",
          className,
        )}
        disabled={options.length === 0}
        onClick={() => setIsOpen((open) => !open)}
        ref={triggerRef}
        type="button"
      >
        <span className="flex min-w-0 items-center gap-2 truncate">
          {selectedOption ? (renderValue?.(selectedOption) ?? selectedOption.label) : "Select…"}
        </span>
        {showChevron && (
          <svg
            aria-hidden="true"
            className={cn(
              "size-4 shrink-0 text-secondary transition-transform",
              isOpen && "rotate-180",
            )}
            fill="none"
            viewBox="0 0 20 20"
          >
            <path
              d="m5 7.5 5 5 5-5"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.7"
            />
          </svg>
        )}
      </button>

      {isOpen && (
        <div
          className="absolute right-0 top-full z-30 mt-2 min-w-44 popover-unroll rounded-box border border-base-300 bg-base-100 p-1.5 shadow-xl shadow-black/10"
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
        >
          {options.map((option, index) => {
            const selected = option.value === value;
            return (
              <button
                aria-selected={selected}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between gap-3 rounded-field px-3 py-2 text-left text-sm text-base-content transition hover:bg-base-200 focus-visible:bg-base-200 focus-visible:outline-none",
                  selected && "font-semibold",
                )}
                key={option.value}
                onClick={() => {
                  onValueChange(option.value);
                  setIsOpen(false);
                  triggerRef.current?.focus();
                }}
                ref={(element) => {
                  optionRefs.current[index] = element;
                }}
                role="option"
                type="button"
              >
                <span className="flex min-w-0 items-center gap-2">{option.label}</span>
                {selected && (
                  <svg
                    aria-hidden="true"
                    className="size-4 shrink-0 text-primary"
                    fill="none"
                    viewBox="0 0 20 20"
                  >
                    <path
                      d="m4.5 10 3.5 3.5 7.5-7.5"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.8"
                    />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export { Select };
export type { SelectOption, SelectProps, SelectVariant };
