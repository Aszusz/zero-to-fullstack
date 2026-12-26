import { type ReactNode } from "react";
import { Button } from "./Button";
import { cn } from "../../lib/utils";

type SegmentedControlOption<TValue extends string> = {
  value: TValue;
  label: ReactNode;
};

type SegmentedControlProps<TValue extends string> = {
  "aria-label": string;
  className?: string;
  onValueChange: (value: TValue) => void;
  options: readonly SegmentedControlOption<TValue>[];
  value: TValue;
};

function SegmentedControl<TValue extends string>({
  "aria-label": ariaLabel,
  className,
  onValueChange,
  options,
  value,
}: SegmentedControlProps<TValue>) {
  return (
    <div
      aria-label={ariaLabel}
      className={cn("grid max-w-full gap-1 rounded-field bg-base-200 p-1", className)}
      role="group"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((option) => {
        const selected = value === option.value;

        return (
          <Button
            aria-pressed={selected}
            className={cn(
              "h-9 rounded-[5px] px-1.5 text-xs transition-colors focus-visible:z-10 focus-visible:outline-primary",
              selected
                ? "bg-base-100 font-semibold text-base-content shadow-sm hover:bg-base-100"
                : "text-secondary hover:bg-base-300 hover:text-base-content",
            )}
            key={option.value}
            onClick={() => onValueChange(option.value)}
            variant="ghost"
          >
            {option.label}
          </Button>
        );
      })}
    </div>
  );
}

export { SegmentedControl };
export type { SegmentedControlOption, SegmentedControlProps };
