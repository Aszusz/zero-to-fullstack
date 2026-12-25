import { type HTMLAttributes } from "react";
import { cn } from "../../lib/utils";

type ProgressBarProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  value: number;
  max?: number;
  indicatorClassName?: string;
};

function ProgressBar({
  className,
  indicatorClassName,
  max = 100,
  value,
  ...props
}: ProgressBarProps) {
  const safeMax = max > 0 ? max : 1;
  const safeValue = Math.min(Math.max(value, 0), safeMax);
  const percentage = (safeValue / safeMax) * 100;

  return (
    <div
      {...props}
      aria-valuemax={safeMax}
      aria-valuemin={0}
      aria-valuenow={safeValue}
      className={cn("h-1.5 overflow-hidden rounded-full bg-base-200", className)}
      role="progressbar"
    >
      <div
        className={cn(
          "h-full rounded-full bg-primary transition-[width] duration-300",
          indicatorClassName,
        )}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}

export { ProgressBar };
export type { ProgressBarProps };
