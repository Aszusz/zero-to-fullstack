import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "../../components/auth/AuthPage";

export const Route = createFileRoute("/_public/signup")({
  component: () => <AuthPage mode="signup" />,
});
