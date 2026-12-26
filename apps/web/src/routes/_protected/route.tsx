import { createFileRoute, redirect } from "@tanstack/react-router";
import { AppLayout } from "../../components/layout/AppLayout";
import { authClient } from "../../lib/auth";

// eslint-disable-next-line react/only-export-components
function ProtectedLayout() {
  const { session } = Route.useRouteContext();
  return <AppLayout showUserMenu user={session.user} />;
}

export const Route = createFileRoute("/_protected")({
  beforeLoad: async () => {
    const { data: session } = await authClient.getSession();
    if (!session) {
      throw redirect({ to: "/login" });
    }

    return { session };
  },
  component: ProtectedLayout,
});
