import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { authClient } from "../../lib/auth";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";

type AuthPageProps = {
  mode: "login" | "signup";
};

export function AuthPage({ mode }: AuthPageProps) {
  const navigate = useNavigate();
  const isSignup = mode === "signup";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const result = isSignup
        ? await authClient.signUp.email({ name: name.trim(), email: email.trim(), password })
        : await authClient.signIn.email({ email: email.trim(), password });

      if (result.error) {
        setError(result.error.message ?? "Unable to authenticate. Please try again.");
        return;
      }

      await navigate({ to: "/todos", search: { filter: "all" } });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to authenticate.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-neutral px-6 py-12 font-sans text-base-content">
      <section className="w-full max-w-sm rounded-box border border-base-300 bg-base-100 p-8 shadow-sm">
        <h1 className="text-2xl font-bold tracking-tight">
          {isSignup ? "Create account" : "Welcome back"}
        </h1>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          {isSignup && (
            <label className="flex flex-col gap-2 text-sm font-medium">
              Name
              <Input
                autoComplete="name"
                className="w-full flex-none"
                onChange={(event) => setName(event.target.value)}
                required
                value={name}
              />
            </label>
          )}
          <label className="flex flex-col gap-2 text-sm font-medium">
            Email
            <Input
              autoComplete="email"
              className="w-full flex-none"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>
          <label className="flex flex-col gap-2 text-sm font-medium">
            Password
            <Input
              autoComplete={isSignup ? "new-password" : "current-password"}
              className="w-full flex-none"
              minLength={8}
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>

          {error && (
            <p
              className="rounded-field border border-error/30 bg-error/5 px-3 py-2 text-sm text-error"
              role="alert"
            >
              {error}
            </p>
          )}

          <Button
            className="h-11 w-full text-sm font-semibold"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Please wait…" : isSignup ? "Create account" : "Log in"}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-secondary">
          {isSignup ? "Already have an account? " : "New here? "}
          <Link
            className="font-semibold text-primary hover:underline"
            to={isSignup ? "/login" : "/singup"}
          >
            {isSignup ? "Log in" : "Create an account"}
          </Link>
        </p>
      </section>
    </main>
  );
}
