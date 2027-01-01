import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@table-kit/core": fileURLToPath(new URL("../table-core/src/index.ts", import.meta.url)),
    },
  },
  test: {
    environment: "node",
  },
});
