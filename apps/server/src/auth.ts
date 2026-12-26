import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { authAccount, authSession, authUser, authVerification, db } from "@zero-to-fullstack/db";

const baseURL = Bun.env.BETTER_AUTH_URL ?? `http://localhost:${Bun.env.PORT ?? 3000}`;
const webOrigin = Bun.env.WEB_ORIGIN ?? "http://localhost:5173";

export const auth = betterAuth({
  baseURL,
  secret: Bun.env.BETTER_AUTH_SECRET ?? "dev-only-secret-change-this-before-production-please",
  trustedOrigins: [webOrigin],
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: authUser,
      session: authSession,
      account: authAccount,
      verification: authVerification,
    },
  }),
  emailAndPassword: {
    enabled: true,
  },
});
