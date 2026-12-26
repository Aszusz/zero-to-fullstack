import { RPCHandler } from "@orpc/server/fetch";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { auth } from "./auth";
import { todosRouter } from "./todos";
import { serverEnv } from "./env";

const app = new Hono();
const rpcHandler = new RPCHandler(todosRouter);
const corsOptions = {
  origin: serverEnv.webOrigin,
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

Bun.serve({
  port: serverEnv.port,
  fetch: (request) => app.fetch(request),
});

console.log(`Server listening on ${serverEnv.authUrl}`);
