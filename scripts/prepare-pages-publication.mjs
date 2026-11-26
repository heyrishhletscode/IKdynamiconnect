import fs from "node:fs/promises";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = path.resolve(import.meta.dirname, "..");
const checkout = path.join(root, ".publish");
const output = path.join(root, ".pages-build", "out");
const packageJson = JSON.parse(await fs.readFile(path.join(root, "package.json"), "utf8"));
const version = `v${packageJson.version}`;
if (!/^v\d+\.\d+\.\d+$/.test(version)) throw new Error("A numeric release version is required.");
await fs.access(path.join(checkout, ".git"));
const branch = execFileSync("git", ["branch", "--show-current"], { cwd: checkout, encoding: "utf8" }).trim();
if (branch !== "gh-pages") throw new Error("The .publish checkout must be on gh-pages.");
if (execFileSync("git", ["status", "--porcelain"], { cwd: checkout, encoding: "utf8" }).trim()) {
  throw new Error("The publication checkout has uncommitted changes. Review them before publishing.");
}
const manifest = JSON.parse(await fs.readFile(path.join(output, "version.json"), "utf8"));
if (manifest.version !== version || manifest.basePath !== `/IKdynamiconnect/versions/${version}`) {
  throw new Error("Static output is stale. Run npm run build:pages for the current version.");
}
const versionsDirectory = path.join(checkout, "versions");
await fs.mkdir(versionsDirectory, { recursive: true });
const existing = await fs.readdir(versionsDirectory, { withFileTypes: true });
if (existing.some((entry) => entry.name === version)) {
  throw new Error(`${version} already exists. Published website versions must not be overwritten.`);
}
await fs.cp(output, path.join(versionsDirectory, version), { recursive: true });
const versions = [...existing.filter((entry) => entry.isDirectory() && /^v\d+\.\d+\.\d+$/.test(entry.name)).map((entry) => entry.name), version]
  .sort((a, b) => b.localeCompare(a, "en", { numeric: true }));
const styles = "body{max-width:760px;margin:10vh auto;padding:24px;font:17px/1.7 system-ui;color:#162440;background:#fafbf8}a{color:#254ce6}li{margin:12px 0}";
const page = (title, content, head = "") => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><style>${styles}</style>${head}</head><body>${content}</body></html>`;
await fs.writeFile(path.join(checkout, "index.html"), page(
  "IK Dynamic Connect",
  `<h1>IK Dynamic Connect</h1><p><a href="versions/${version}/">Open the website</a></p><p><a href="versions/">Browse saved website versions</a></p>`,
  `<meta http-equiv="refresh" content="0; url=versions/${version}/">`
));
await fs.writeFile(path.join(versionsDirectory, "index.html"), page(
  "Saved website versions | IK Dynamic Connect",
  `<h1>Saved website versions</h1><p>Each link preserves a published design for client review.</p><ul>${versions.map((item) => `<li><a href="${item}/">${item}${item === version ? " - latest" : ""}</a></li>`).join("")}</ul><p>Earlier source-only versions: <a href="https://github.com/heyrishhletscode/IKdynamiconnect/releases">GitHub releases</a>.</p>`
));
await fs.writeFile(path.join(checkout, "404.html"), page(
  "Page not found | IK Dynamic Connect",
  '<h1>Let\'s reconnect.</h1><p>That page could not be found.</p><a href="/IKdynamiconnect/">Open the latest website</a>'
));
await fs.writeFile(path.join(checkout, ".nojekyll"), "");
console.log(`Prepared ${version} for gh-pages; previous website versions are preserved.`);
console.log("Review and commit .publish, then push gh-pages. This command does not upload.");
