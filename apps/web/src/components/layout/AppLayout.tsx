import { Outlet, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { authClient } from "../../lib/auth";
import { useTheme } from "../../hooks/useTheme";
import { AppHeader, type AppHeaderUser } from "./AppHeader";

type AppLayoutProps = {
  user?: AppHeaderUser;
  showUserMenu?: boolean;
};

export function AppLayout({ user, showUserMenu = false }: AppLayoutProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { theme, setTheme } = useTheme();

  async function signOut() {
    await authClient.signOut();
    queryClient.clear();
    await navigate({ to: "/login" });
  }

  return (
    <div className="min-h-screen bg-neutral font-sans text-base-content transition-colors">
      <AppHeader
        onLogout={showUserMenu ? signOut : undefined}
        onThemeChange={setTheme}
        theme={theme}
        user={user}
      />
      <Outlet />
    </div>
  );
}
