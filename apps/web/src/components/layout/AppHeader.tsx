import { Avatar } from "../ui/Avatar";
import { DropdownMenu, DropdownMenuItem } from "../ui/DropdownMenu";
import { Select, type SelectOption } from "../ui/Select";
import type { ThemePreference } from "../../hooks/useTheme";

export type AppHeaderUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
};

type AppHeaderProps = {
  user?: AppHeaderUser;
  onLogout?: () => void;
  onThemeChange: (theme: ThemePreference) => void;
  theme: ThemePreference;
};

function ThemeIcon({ theme }: { theme: ThemePreference }) {
  return (
    <svg
      aria-hidden="true"
      className="size-4 shrink-0 text-secondary"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
      viewBox="0 0 20 20"
    >
      {theme === "system" ? (
        <>
          <rect height="10.5" rx="1.5" width="13.5" x="3.25" y="3.25" />
          <path d="M7 17h6M10 13.75V17" />
        </>
      ) : theme === "light" ? (
        <>
          <circle cx="10" cy="10" r="3" />
          <path d="M10 2.5v1.25m0 12.5v1.25M17.5 10h-1.25M3.75 10H2.5m12.8-5.3-.9.9m-8.8 8.8-.9.9m11.6 0-.9-.9m-8.8-8.8-.9-.9" />
        </>
      ) : (
        <path d="M16.2 12.5A6.25 6.25 0 0 1 7.5 3.8 6.5 6.5 0 1 0 16.2 12.5Z" />
      )}
    </svg>
  );
}

function ThemeChoice({ theme, children }: { theme: ThemePreference; children: string }) {
  return (
    <span className="flex items-center gap-2">
      <ThemeIcon theme={theme} />
      <span>{children}</span>
    </span>
  );
}

const themeOptions: readonly SelectOption<ThemePreference>[] = [
  { value: "system", label: <ThemeChoice theme="system">System</ThemeChoice> },
  { value: "light", label: <ThemeChoice theme="light">Light</ThemeChoice> },
  { value: "dark", label: <ThemeChoice theme="dark">Dark</ThemeChoice> },
];

export function AppHeader({ user, onLogout, onThemeChange, theme }: AppHeaderProps) {
  const displayName = user?.name?.trim() || user?.email || "Account";
  const avatarName = user?.name?.trim() || user?.email;

  return (
    <header className="sticky top-0 z-10 border-b border-base-300 bg-base-100">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
        <span className="text-sm font-semibold tracking-tight">zero-to-fullstack</span>
        <div className="flex items-center gap-3">
          <Select
            aria-label={`Color theme: ${theme}`}
            className="min-w-0 px-2.5"
            onValueChange={onThemeChange}
            options={themeOptions}
            renderValue={(option) => <ThemeIcon theme={option.value} />}
            showChevron={false}
            value={theme}
            variant="ghost"
          />
          {onLogout && (
            <DropdownMenu
              trigger={
                <button
                  aria-label={`Open account menu for ${displayName}`}
                  className="cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  type="button"
                >
                  <Avatar name={avatarName} size="sm" src={user?.image} />
                </button>
              }
            >
              <div className="px-3 py-2" role="none">
                <p className="truncate text-sm font-semibold text-base-content">{displayName}</p>
                {user?.email && <p className="truncate text-xs text-secondary">{user.email}</p>}
              </div>
              <div aria-hidden="true" className="my-1 border-t border-base-300" />
              <DropdownMenuItem onClick={onLogout}>Log out</DropdownMenuItem>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  );
}
