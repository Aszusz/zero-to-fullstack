import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import { defineConfig } from "vite-plus";

// https://vite.dev/config/
export default defineConfig({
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
});
