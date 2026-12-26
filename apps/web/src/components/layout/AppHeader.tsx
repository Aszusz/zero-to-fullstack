import { Avatar } from "../ui/Avatar";
import { DropdownMenu, DropdownMenuItem } from "../ui/DropdownMenu";

export type AppHeaderUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
};

type AppHeaderProps = {
  user?: AppHeaderUser;
  onLogout?: () => void;
};

export function AppHeader({ user, onLogout }: AppHeaderProps) {
  const displayName = user?.name?.trim() || user?.email || "Account";
  const avatarName = user?.name?.trim() || user?.email;

  return (
    <header className="sticky top-0 z-10 border-b border-base-300 bg-base-100">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
        <span className="text-sm font-semibold tracking-tight">zero-to-fullstack</span>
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
    </header>
  );
}
