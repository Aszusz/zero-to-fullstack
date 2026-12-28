import { createORPCClient } from "@orpc/client";
import { RPCLink } from "@orpc/client/fetch";
import type { ContractRouterClient } from "@orpc/contract";
import { createTanstackQueryUtils } from "@orpc/tanstack-query";
import type { appContract } from "@zero-to-fullstack/contracts";

const origin = import.meta.env.SSR ? "http://localhost" : window.location.origin;
const link = new RPCLink({
  url: new URL("/rpc", origin),
  fetch: (request, init) => fetch(request, { ...init, credentials: "include" }),
});

export const client: ContractRouterClient<typeof appContract> = createORPCClient(link);
export const orpc = createTanstackQueryUtils(client, { path: ["rpc"] });
