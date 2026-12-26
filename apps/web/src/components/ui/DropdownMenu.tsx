import {
  cloneElement,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { cn } from "../../lib/utils";

type DropdownMenuProps = {
  trigger: ReactElement<ButtonHTMLAttributes<HTMLButtonElement>>;
  children: ReactNode;
  align?: "start" | "end";
};

type DropdownMenuItemProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  destructive?: boolean;
};

function DropdownMenu({ trigger, children, align = "end" }: DropdownMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const generatedTriggerId = useId();
  const triggerId = trigger.props.id ?? generatedTriggerId;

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

  useEffect(() => {
    if (isOpen) {
      menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]:not(:disabled)')?.focus();
    }
  }, [isOpen]);

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      setIsOpen(false);
      document.getElementById(triggerId)?.focus();
      return;
    }

    if (event.key === "ArrowDown" && !isOpen) {
      event.preventDefault();
      setIsOpen(true);
      return;
    }

    if (!isOpen || !["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;

    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not(:disabled)') ?? [],
    );
    if (items.length === 0) return;

    event.preventDefault();
    const currentIndex = items.indexOf(document.activeElement as HTMLElement);
    const nextIndex =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? items.length - 1
          : (currentIndex + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
    items[nextIndex]?.focus();
  }

  const triggerWithMenuBehavior = cloneElement(trigger, {
    "aria-controls": menuId,
    "aria-expanded": isOpen,
    "aria-haspopup": "menu",
    id: triggerId,
    onClick: (event) => {
      trigger.props.onClick?.(event);
      if (!event.defaultPrevented) setIsOpen((open) => !open);
    },
  });

  return (
    <div className="relative inline-flex" onKeyDown={handleKeyDown} ref={rootRef}>
      {triggerWithMenuBehavior}
      {isOpen && (
        <div
          aria-labelledby={triggerId}
          className={cn(
            "absolute top-full z-20 mt-2 min-w-52 popover-unroll rounded-box border border-base-300 bg-base-100 p-1 shadow-lg",
            align === "end" ? "right-0" : "left-0",
          )}
          id={menuId}
          onClick={() => setIsOpen(false)}
          ref={menuRef}
          role="menu"
        >
          {children}
        </div>
      )}
    </div>
  );
}

function DropdownMenuItem({
  className,
  destructive = false,
  type = "button",
  ...props
}: DropdownMenuItemProps) {
  return (
    <button
      className={cn(
        "flex w-full cursor-pointer items-center rounded-field px-3 py-2 text-left text-sm transition focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50",
        destructive ? "text-error hover:bg-error/10" : "text-base-content hover:bg-base-200",
        className,
      )}
      role="menuitem"
      type={type}
      {...props}
    />
  );
}

export { DropdownMenu, DropdownMenuItem };
export type { DropdownMenuItemProps, DropdownMenuProps };
