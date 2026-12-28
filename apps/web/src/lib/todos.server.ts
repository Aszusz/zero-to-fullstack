import { createORPCClient } from "@orpc/client";
import { RPCLink } from "@orpc/client/fetch";
import type { ContractRouterClient } from "@orpc/contract";
import type { appContract } from "@zero-to-fullstack/contracts";
import { getRequestHeader } from "@tanstack/react-start/server";
import { getApiInternalUrl } from "./api.server";

export async function readTodos() {
  const cookie = getRequestHeader("cookie");
  const link = new RPCLink({
    url: new URL("/rpc", getApiInternalUrl()),
    headers: cookie ? { cookie } : undefined,
  });
  const client: ContractRouterClient<typeof appContract> = createORPCClient(link);
  return client.todos.list({});
}
