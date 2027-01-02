import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // « @/components/… » au lieu de « ../../components/… »
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  server: {
    // en local, /api/... est transmis à l'API : pour le navigateur, tout vient du même site
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
  },
});
