import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { config } from "dotenv";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite-plus";

const envDir = fileURLToPath(new URL("../../", import.meta.url));
const envPath = fileURLToPath(new URL("../../.env", import.meta.url));

export default defineConfig(() => {
  config({ path: envPath });
  const serverUrl = process.env.VITE_SERVER_URL;
  if (!serverUrl) {
    throw new Error("Missing required environment variable VITE_SERVER_URL in .env.");
  }

  try {
    new URL(serverUrl);
  } catch {
    throw new Error("VITE_SERVER_URL must be an absolute URL in .env.");
  }

  const webPort = Number(process.env.WEB_PORT ?? 5173);
  if (!Number.isInteger(webPort) || webPort < 1 || webPort > 65535) {
    throw new Error("WEB_PORT must be an integer between 1 and 65535.");
  }

  return {
    envDir,
    server: { port: webPort, strictPort: true },
    plugins: [
      tanstackRouter({
        target: "react",
        quoteStyle: "double",
        semicolons: true,
        enableRouteTreeFormatting: true,
      }),
      react(),
      tailwindcss(),
    ],
  };
});
