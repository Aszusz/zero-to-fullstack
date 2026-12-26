import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { authAccount, authSession, authUser, authVerification, db } from "@zero-to-fullstack/db";
import { serverEnv } from "./env";

export const auth = betterAuth({
  baseURL: serverEnv.authUrl,
  secret: serverEnv.authSecret,
  trustedOrigins: [serverEnv.webOrigin],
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
