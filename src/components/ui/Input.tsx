import { type InputHTMLAttributes } from "react";
import { cn } from "../../lib/utils";

type InputProps = InputHTMLAttributes<HTMLInputElement>;

function Input({ className, type = "text", ...props }: InputProps) {
  return (
    <input
      className={cn(
        "h-11 min-w-0 flex-1 cursor-text rounded-field border border-base-300 bg-neutral px-3.5 text-sm text-base-content outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20",
        className,
      )}
      type={type}
      {...props}
    />
  );
}

export { Input };
export type { InputProps };
