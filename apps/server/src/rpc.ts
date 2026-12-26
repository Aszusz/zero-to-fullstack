import { RPCHandler } from "@orpc/server/fetch";
import { appRouter } from "./features";

export const rpcHandler = new RPCHandler(appRouter);
