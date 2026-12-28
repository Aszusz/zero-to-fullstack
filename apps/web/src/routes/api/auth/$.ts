import { createFileRoute } from "@tanstack/react-router";
import { forwardToApi } from "../../../lib/api.server";

export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      GET: ({ request }) => forwardToApi(request),
      POST: ({ request }) => forwardToApi(request),
      OPTIONS: ({ request }) => forwardToApi(request),
    },
  },
});
