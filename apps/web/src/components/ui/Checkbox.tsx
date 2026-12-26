import { type InputHTMLAttributes } from "react";
import { cn } from "../../lib/utils";

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "type"> & {
  className?: string;
  wrapperClassName?: string;
};

function Checkbox({ className, disabled, wrapperClassName, ...props }: CheckboxProps) {
  return (
    <label
      className={cn(
        "relative grid size-11 shrink-0 place-items-center",
        disabled ? "cursor-not-allowed" : "cursor-pointer",
        wrapperClassName,
      )}
    >
      <input
        {...props}
        className={cn(
          "peer size-5 cursor-pointer appearance-none rounded-[5px] border-[1.5px] border-secondary bg-transparent transition-all duration-150 ease-out active:scale-90 checked:border-primary checked:bg-primary hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100",
          className,
        )}
        disabled={disabled}
        type="checkbox"
      />
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute size-3.5 scale-75 text-primary-content opacity-0 transition-all duration-150 ease-out peer-checked:scale-100 peer-checked:opacity-100 motion-reduce:transition-none motion-reduce:scale-100"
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
  );
}

export { Checkbox };
export type { CheckboxProps };
