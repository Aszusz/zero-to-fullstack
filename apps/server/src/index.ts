import { RPCHandler } from "@orpc/server/fetch";
import { Hono } from "hono";
import { todosRouter } from "./todos";

const app = new Hono();
const rpcHandler = new RPCHandler(todosRouter);

app.get("/health", (c) => c.json({ status: "ok" }));

app.use("/rpc/*", async (c, next) => {
  const { matched, response } = await rpcHandler.handle(c.req.raw, {
    prefix: "/rpc",
    context: {},
  });

  if (matched) {
    return c.newResponse(response.body, response);
  }

  await next();
});

const port = Number(Bun.env.PORT ?? 3000);

Bun.serve({
  port,
  fetch: (request) => app.fetch(request),
});

console.log(`Server listening on http://localhost:${port}`);
