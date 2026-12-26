import { createFileRoute, redirect } from "@tanstack/react-router";
import { AppLayout } from "../../components/layout/AppLayout";
import { authClient } from "../../lib/auth";

export const Route = createFileRoute("/_protected")({
  beforeLoad: async () => {
    const { data: session } = await authClient.getSession();
    if (!session) {
      throw redirect({ to: "/login" });
    }

    return { session };
  },
  component: () => <AppLayout showLogout />,
});
