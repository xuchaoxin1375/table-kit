import { mkdir, readdir, rm } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = resolve(root, "dist-packages");

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });

for (const name of ["@table-kit/core", "@table-kit/ui", "@table-kit/presets"]) {
  execFileSync("pnpm", ["--filter", name, "pack", "--pack-destination", outDir], {
    cwd: root,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
}

const files = (await readdir(outDir)).filter((file) => file.endsWith(".tgz")).sort();
for (const file of files) console.log(`packed: ${file}`);
