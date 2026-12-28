import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { config } from "dotenv";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite-plus";

const envDir = fileURLToPath(new URL("../../", import.meta.url));
const envPath = fileURLToPath(new URL("../../.env", import.meta.url));

export default defineConfig(() => {
  config({ path: envPath });

  const webPort = Number(process.env.WEB_PORT ?? 5173);
  if (!Number.isInteger(webPort) || webPort < 1 || webPort > 65535) {
    throw new Error("WEB_PORT must be an integer between 1 and 65535.");
  }
  process.env.PORT = String(webPort);

  return {
    envDir,
    server: { port: webPort, strictPort: true },
    plugins: [tanstackStart(), nitro({ preset: "bun" }), react(), tailwindcss()],
  };
});
