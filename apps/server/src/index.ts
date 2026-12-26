import { RPCHandler } from "@orpc/server/fetch";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { auth } from "./auth";
import { todosRouter } from "./todos";

const app = new Hono();
const rpcHandler = new RPCHandler(todosRouter);
const webOrigin = Bun.env.WEB_ORIGIN ?? "http://localhost:5173";
const corsOptions = {
  origin: webOrigin,
  allowMethods: ["GET", "POST", "OPTIONS"],
  allowHeaders: ["Content-Type", "Authorization"],
  credentials: true,
};

app.get("/health", (c) => c.json({ status: "ok" }));

app.use("/api/auth/*", cors(corsOptions));
app.on(["GET", "POST"], "/api/auth/**", (c) => auth.handler(c.req.raw));

app.use("/rpc/*", cors(corsOptions));
app.use("/rpc/*", async (c, next) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  const { matched, response } = await rpcHandler.handle(c.req.raw, {
    prefix: "/rpc",
    context: { session },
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
