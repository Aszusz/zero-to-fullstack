import { Outlet, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { authClient } from "../../lib/auth";
import { AppHeader } from "./AppHeader";

type AppLayoutProps = {
  showLogout?: boolean;
};

export function AppLayout({ showLogout = false }: AppLayoutProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  async function signOut() {
    await authClient.signOut();
    queryClient.clear();
    await navigate({ to: "/login" });
  }

  return (
    <div className="min-h-screen bg-neutral font-sans text-base-content transition-colors">
      <AppHeader onLogout={showLogout ? signOut : undefined} />
      <Outlet />
    </div>
  );
}
