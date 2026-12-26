import { RPCHandler } from "@orpc/server/fetch";
import { todosRouter } from "./features/todos/router";

// Keep feature routers composed here so adding or removing a feature doesn't
// require mixing route composition into the Hono server setup.
export const rpcHandler = new RPCHandler(todosRouter);
