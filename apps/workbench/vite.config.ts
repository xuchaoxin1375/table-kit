import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const resolveFromWorkbench = (relativePath: string) =>
  fileURLToPath(new URL(relativePath, import.meta.url));

const demoBase = process.env.TABLE_KIT_DEMO_BASE;
const base = demoBase ? `${demoBase.replace(/\/+$/, "")}/` : "/";

export default defineConfig({
  base,
  plugins: [react()],
  resolve: {
    alias: [
      {
        find: /^table-kit-core$/,
        replacement: resolveFromWorkbench("../../packages/table-core/src/index.ts"),
      },
      {
        find: /^table-kit-ui\/styles\.css$/,
        replacement: resolveFromWorkbench("../../packages/table-ui/src/styles/table-ui.css"),
      },
      {
        find: /^table-kit-ui\/table$/,
        replacement: resolveFromWorkbench("../../packages/table-ui/src/table/index.ts"),
      },
      {
        find: /^table-kit-ui\/overlays$/,
        replacement: resolveFromWorkbench("../../packages/table-ui/src/overlays/index.ts"),
      },
      {
        find: /^table-kit-ui\/filters$/,
        replacement: resolveFromWorkbench("../../packages/table-ui/src/filters/index.ts"),
      },
      {
        find: /^table-kit-ui\/ui$/,
        replacement: resolveFromWorkbench("../../packages/table-ui/src/ui/index.ts"),
      },
      {
        find: /^table-kit-ui\/hooks$/,
        replacement: resolveFromWorkbench("../../packages/table-ui/src/lib/index.ts"),
      },
      {
        find: /^table-kit-ui$/,
        replacement: resolveFromWorkbench("../../packages/table-ui/src/index.ts"),
      },
      {
        find: /^table-kit-presets$/,
        replacement: resolveFromWorkbench("../../packages/table-presets/src/index.ts"),
      },
    ],
  },
});
