import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { readSession } from "./auth.server";

export const getCurrentSession = createServerFn({ method: "GET" }).handler(() =>
  readSession(getRequestHeader("cookie")),
);
