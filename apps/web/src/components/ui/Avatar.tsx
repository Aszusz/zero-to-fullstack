import { useState } from "react";
import { cn } from "../../lib/utils";

type AvatarSize = "sm" | "md" | "lg";

type AvatarProps = {
  name?: string | null;
  src?: string | null;
  alt?: string;
  size?: AvatarSize;
  className?: string;
};

const sizeClasses: Record<AvatarSize, string> = {
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-12 text-base",
};

function getInitials(name?: string | null) {
  const trimmedName = name?.trim();
  if (!trimmedName) return "U";

  const parts = trimmedName.split(/\s+/);
  if (parts.length > 1) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }

  return (trimmedName.includes("@") ? trimmedName[0] : trimmedName.slice(0, 2)).toUpperCase();
}

function Avatar({ name, src, alt, size = "md", className }: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imageFailed = src !== undefined && src !== null && failedSrc === src;

  const accessibleName = alt ?? (name ? `${name}'s avatar` : "User avatar");

  return (
    <span
      aria-label={accessibleName}
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 font-semibold text-primary dark:bg-accent dark:text-accent-content",
        sizeClasses[size],
        className,
      )}
      role="img"
    >
      {src && !imageFailed ? (
        <img
          alt=""
          className="size-full object-cover"
          onError={() => setFailedSrc(src)}
          src={src}
        />
      ) : (
        <span aria-hidden="true">{getInitials(name)}</span>
      )}
    </span>
  );
}

export { Avatar };
export type { AvatarProps, AvatarSize };
