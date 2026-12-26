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
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );

  return (
    <div
      aria-label={ariaLabel}
      className={cn(
        "relative isolate grid max-w-full gap-1 rounded-field bg-base-200 p-1",
        className,
      )}
      role="group"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-1 left-1 rounded-[5px] bg-base-100 shadow-sm transition-transform duration-200 ease-out motion-reduce:transition-none"
        style={{
          transform: `translateX(calc(${selectedIndex * 100}% + ${selectedIndex * 4}px))`,
          width: `calc((100% - ${8 + (options.length - 1) * 4}px) / ${options.length})`,
        }}
      />
      {options.map((option) => {
        const selected = value === option.value;

        return (
          <Button
            aria-pressed={selected}
            className={cn(
              "relative z-10 h-9 rounded-[5px] px-1.5 text-xs transition-all duration-150 ease-out enabled:hover:translate-y-0 focus-visible:z-20 focus-visible:outline-primary",
              selected
                ? "font-semibold text-base-content enabled:hover:bg-transparent"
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
