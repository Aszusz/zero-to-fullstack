import { createORPCClient } from "@orpc/client";
import { RPCLink } from "@orpc/client/fetch";
import type { ContractRouterClient } from "@orpc/contract";
import { createTanstackQueryUtils } from "@orpc/tanstack-query";
import type { todoContract } from "@zero-to-fullstack/contracts";

const link = new RPCLink({
  url: new URL("/rpc", import.meta.env.VITE_SERVER_URL ?? "http://localhost:3000"),
  fetch: (request, init) => fetch(request, { ...init, credentials: "include" }),
});

export const client: ContractRouterClient<typeof todoContract> = createORPCClient(link);
export const orpc = createTanstackQueryUtils(client, { path: ["todos"] });
