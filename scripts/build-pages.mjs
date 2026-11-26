import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";

const root = path.resolve(import.meta.dirname, "..");
const require = createRequire(import.meta.url);
const packageJson = JSON.parse(await fs.readFile(path.join(root, "package.json"), "utf8"));
if (!/^\d+\.\d+\.\d+$/.test(packageJson.version)) throw new Error("A numeric release version is required.");
const basePath = `/IKdynamiconnect/versions/v${packageJson.version}`;
const stage = path.join(root, ".pages-build");
await fs.rm(stage, { recursive: true, force: true });
await fs.mkdir(stage, { recursive: true });
const apiDirectory = path.join(root, "app", "api");
for (const item of ["app", "components", "lib", "public", "next.config.ts", "next-env.d.ts", "tsconfig.json", "package.json"]) {
  await fs.cp(path.join(root, item), path.join(stage, item), {
    recursive: true,
    filter: (source) => source !== apiDirectory && !source.startsWith(`${apiDirectory}${path.sep}`)
  });
}
const cssPath = path.join(stage, "app", "globals.css");
const css = await fs.readFile(cssPath, "utf8");
if (!css.includes('url("/fonts/manrope.ttf")')) throw new Error("The local font path changed; update the static asset mapping.");
await fs.writeFile(cssPath, css.replace('url("/fonts/manrope.ttf")', `url("${basePath}/fonts/manrope.ttf")`));
const result = spawnSync(process.execPath, [require.resolve("next/dist/bin/next"), "build", "--webpack"], {
  cwd: stage,
  stdio: "inherit",
  env: {
    ...process.env,
    NEXT_TELEMETRY_DISABLED: "1",
    NEXT_PUBLIC_STATIC_PREVIEW: "true",
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_SITE_VERSION: packageJson.version,
    NEXT_TRACE_ROOT: path.resolve(root, "..")
  }
});
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);

// Next 16's Windows exporter retains path separators; its client requests dot-separated segment filenames.
async function normalizeSegmentFiles(directory) {
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === "_next") continue;
    const nested = path.join(directory, entry.name);
    if (entry.name.startsWith("__next.")) {
      for (const relative of await fs.readdir(nested, { recursive: true })) {
        if (!relative.endsWith(".txt")) continue;
        await fs.copyFile(path.join(nested, relative), path.join(directory, `${entry.name}.${relative.split(path.sep).join(".")}`));
      }
    } else {
      await normalizeSegmentFiles(nested);
    }
  }
}
await normalizeSegmentFiles(path.join(stage, "out"));
await fs.writeFile(path.join(stage, "out", "version.json"), JSON.stringify({ version: `v${packageJson.version}`, basePath }, null, 2));
const destination = path.join(root, ".pages-preview", ...basePath.split("/").filter(Boolean));
await fs.rm(destination, { recursive: true, force: true });
await fs.cp(path.join(stage, "out"), destination, { recursive: true });
console.log(`Static website ready at ${destination}`);
console.log(`Version path: ${basePath}/`);
