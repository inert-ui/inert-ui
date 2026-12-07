// Puts the library into each app the way `npm i inert-ui` would: packed, then
// unpacked into the app's node_modules. A link to the repository would hide
// mistakes in package.json, such as a file left out of "files".
//
//   node scripts/apps.ts            pack, and unpack into every app
//   node scripts/apps.ts --build    then type-check and build every app with its own toolchain
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { build } from "./build.ts";
import { root } from "./paths.ts";

/** Folders that hold one app each. */
const HOMES = ["tests/apps", "examples"];

/** The site, inertui.dev: one more consumer of the package. */
const SITE = "site";

export function apps(): string[] {
  const inHomes = HOMES.flatMap((home) => {
    const dir = path.join(root, home);
    if (!fs.existsSync(dir)) return [];
    return fs
      .readdirSync(dir)
      .map((name) => path.join(dir, name))
      .filter((app) => fs.existsSync(path.join(app, "package.json")));
  });
  return [...inHomes, path.join(root, SITE)];
}

const run = (command: string, args: string[], cwd: string): string =>
  execFileSync(command, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] });

await build();

const out = path.join(root, "out");
fs.mkdirSync(out, { recursive: true });
const packed = JSON.parse(
  run("npm", ["pack", "--json", "--ignore-scripts", "--pack-destination", out], root),
) as { filename: string }[];
const tarball = path.join(out, packed[0]?.filename ?? "");

for (const app of apps()) {
  // Each app lists inert-ui as a workspace dependency, so `pnpm install` leaves
  // a link to this repository here. The link goes, never what it points at.
  const target = path.join(app, "node_modules", "inert-ui");
  const stat = fs.lstatSync(target, { throwIfNoEntry: false });
  if (stat?.isSymbolicLink()) fs.unlinkSync(target);
  else if (stat) fs.rmSync(target, { recursive: true });
  fs.mkdirSync(target, { recursive: true });
  run("tar", ["-xzf", tarball, "-C", target, "--strip-components=1"], root);
  console.log(`${path.relative(root, app)}  has inert-ui as packed`);
}

if (process.argv.includes("--build")) {
  for (const app of apps()) {
    console.log(
      `\n${path.relative(root, app)}  checking its types against the package, then building`,
    );
    // The types a consumer gets are the published ones, so this is where a
    // missing declaration or a wrong path in package.json shows.
    execFileSync("pnpm", ["run", "--if-present", "check"], { cwd: app, stdio: "inherit" });
    execFileSync("pnpm", ["build"], { cwd: app, stdio: "inherit" });
  }
}
