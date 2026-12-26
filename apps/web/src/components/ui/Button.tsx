import { type ButtonHTMLAttributes } from "react";
import { cn } from "../../lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "outline";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "rounded-field bg-primary text-primary-content shadow-sm enabled:hover:brightness-105 enabled:active:brightness-95 focus-visible:outline-primary disabled:hover:brightness-100",
  secondary:
    "rounded-field bg-base-200 text-base-content enabled:hover:brightness-95 enabled:active:brightness-90 focus-visible:outline-primary",
  ghost: "rounded-field text-base-content enabled:hover:bg-base-200 focus-visible:outline-primary",
  outline:
    "rounded-field border border-base-300 bg-transparent text-base-content enabled:hover:bg-base-200 focus-visible:outline-primary",
};

function Button({ className, type = "button", variant = "primary", ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "cursor-pointer transition-all duration-150 ease-out enabled:hover:-translate-y-px enabled:active:translate-y-0 enabled:active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:translate-y-0 motion-reduce:active:scale-100",
        variantClasses[variant],
        className,
      )}
      type={type}
      {...props}
    />
  );
}

export { Button };
export type { ButtonProps, ButtonVariant };
