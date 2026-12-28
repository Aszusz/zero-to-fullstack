import { createFileRoute } from "@tanstack/react-router";
import { forwardToApi } from "../../lib/api.server";

export const Route = createFileRoute("/health/ready")({
  server: {
    handlers: {
      GET: ({ request }) => forwardToApi(request),
    },
  },
});
