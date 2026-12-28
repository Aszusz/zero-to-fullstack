import { getApiInternalUrl } from "./api.server";

export type AuthSession = {
  user: {
    id: string;
    name: string | null;
    email: string;
    image?: string | null;
  };
};

export async function readSession(cookie: string | undefined): Promise<AuthSession | null> {
  if (!cookie) return null;

  const response = await fetch(new URL("/api/auth/get-session", getApiInternalUrl()), {
    headers: { cookie },
    cache: "no-store",
  });
  if (!response.ok) return null;
  return (await response.json()) as AuthSession | null;
}
