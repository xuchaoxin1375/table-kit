import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const resolveFromWorkbench = (relativePath: string) =>
  fileURLToPath(new URL(relativePath, import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      {
        find: /^@table-kit\/core$/,
        replacement: resolveFromWorkbench("../../packages/table-core/src/index.ts"),
      },
      {
        find: /^@table-kit\/ui\/styles\.css$/,
        replacement: resolveFromWorkbench("../../packages/table-ui/src/styles/table-ui.css"),
      },
      {
        find: /^@table-kit\/ui\/table$/,
        replacement: resolveFromWorkbench("../../packages/table-ui/src/table/index.ts"),
      },
      {
        find: /^@table-kit\/ui\/overlays$/,
        replacement: resolveFromWorkbench("../../packages/table-ui/src/overlays/index.ts"),
      },
      {
        find: /^@table-kit\/ui\/filters$/,
        replacement: resolveFromWorkbench("../../packages/table-ui/src/filters/index.ts"),
      },
      {
        find: /^@table-kit\/ui\/ui$/,
        replacement: resolveFromWorkbench("../../packages/table-ui/src/ui/index.ts"),
      },
      {
        find: /^@table-kit\/ui\/hooks$/,
        replacement: resolveFromWorkbench("../../packages/table-ui/src/lib/index.ts"),
      },
      {
        find: /^@table-kit\/ui$/,
        replacement: resolveFromWorkbench("../../packages/table-ui/src/index.ts"),
      },
      {
        find: /^@table-kit\/presets$/,
        replacement: resolveFromWorkbench("../../packages/table-presets/src/index.ts"),
      },
    ],
  },
  test: {
    environment: "node",
  },
});
