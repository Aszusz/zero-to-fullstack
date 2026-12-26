import { Button } from "../ui/Button";

type AppHeaderProps = {
  onLogout?: () => void;
};

export function AppHeader({ onLogout }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-10 border-b border-base-300 bg-base-100">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
        <span className="text-sm font-semibold tracking-tight">zero-to-fullstack</span>
        {onLogout && (
          <Button className="px-3 py-2 text-sm" onClick={onLogout} type="button" variant="ghost">
            Log out
          </Button>
        )}
      </div>
    </header>
  );
}
