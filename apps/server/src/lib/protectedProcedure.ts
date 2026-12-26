import { ORPCError, os } from "@orpc/server";
import { auth } from "../auth";

export type RPCContext = {
  session: Awaited<ReturnType<typeof auth.api.getSession>>;
};

export const requireAuthenticatedUser = os
  .$context<RPCContext>()
  .middleware(({ context, next }) => {
    if (!context.session) {
      throw new ORPCError("UNAUTHORIZED", { message: "Sign in to continue." });
    }

    return next({ context: { userId: context.session.user.id } });
  });
