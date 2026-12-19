// The optional tokens: every `var(--in-x, fallback)` a stylesheet reads that
// is not one of the 40 system tokens. This file finds them in css/, so the
// list cannot drift from the code, and writes docs/tokens.md.
//
//   node scripts/tokens.ts          writes docs/tokens.md
//
// A token has one fallback wherever it is read. `conflicts` names the ones
// that do not, and a test fails on them.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { cssDir, root } from "./paths.ts";

export interface OptionalToken {
  name: string;
  /** What is used while the token is not set. */
  fallback: string;
  /** The stylesheets that read it, without `.css`. */
  readBy: string[];
  /** A component token belongs to the stylesheet it is named after. A role token is read across components. */
  kind: "role" | "component";
}

/** What each role token is for. A test requires a line for every one the CSS reads. */
export const ROLES: Record<string, string> = {
  "--in-overlay":
    "The ground of everything that floats over the page: Popover, Menu, Tooltip, the Select's list, Dialog, Toast.",
  "--in-info": "The colour of the `info` tone of an Alert and a Toast.",
  "--in-heading-font":
    "The typeface of titles: Dialog, Card, Alert, Toast, Empty, the number of a Stat and the headings of Prose.",
  "--in-heading-weight": "The weight of those titles, and of the name in a Navbar.",
  "--in-gap":
    "The space between the things in a Grid and in a Stack. Their `sm`, `lg` and `xl` gaps are shares of it.",
  "--in-duration-slow":
    "How long a state takes to leave, and how long a large surface or a sliding thumb takes to move.",
  "--in-motion":
    "How much things move. `0` turns movement off and keeps the fades; reduced motion sets it to `0` on every component.",
  "--in-press": "How far a pressed control shrinks, as a share of its size. `0` for none.",
  "--in-press-shape":
    "How much the corners of a pressed Button tighten, as a share of its radius. `0` for none.",
  "--in-interest-delay":
    "How long a Tooltip and a HoverCard wait after the pointer or focus arrives before they open, where the browser opens them on hover. `0s` for at once.",
  "--in-backdrop-blur":
    "How much the page is blurred behind a Dialog with the blurred backdrop, and under a Navbar and a BottomNav.",
  "--in-mobile":
    "The width below which a screen is a phone: a Dialog and a Drawer are a sheet, a Table that asks to be cards is, and its column of actions is left in its place. Set it on the root.",
  "--in-sheet-height":
    "How tall a sheet may be: a Dialog or a Drawer on a narrow screen, and a Drawer at the bottom. Past it the content scrolls.",
};

const tokensFile = path.join(root, "docs", "tokens.md");

const system = (): Set<string> =>
  new Set(
    [...fs.readFileSync(path.join(cssDir, "tokens.css"), "utf8").matchAll(/^\s*(--in-[\w-]+):/gm)]
      .map((m) => m[1])
      .filter((name): name is string => !!name),
  );

/** Every `var(--name, fallback)` in a stylesheet, nested ones included. */
function reads(css: string): [name: string, fallback: string][] {
  const found: [string, string][] = [];
  const opener = /var\(\s*(--in-[\w-]+)\s*,/g;
  for (let m = opener.exec(css); m; m = opener.exec(css)) {
    let depth = 1;
    let i = opener.lastIndex;
    for (; i < css.length && depth > 0; i++) {
      if (css[i] === "(") depth++;
      if (css[i] === ")") depth--;
    }
    const fallback = css
      .slice(opener.lastIndex, i - 1)
      .replace(/\s+/g, " ")
      .replace(/\( /g, "(")
      .replace(/ \)/g, ")")
      .trim();
    if (m[1]) found.push([m[1], fallback]);
    // Go on from just after the name, so a fallback that is itself a var() is read too.
  }
  return found;
}

export function optionalTokens(): { tokens: OptionalToken[]; conflicts: string[] } {
  const known = system();
  const files = fs
    .readdirSync(cssDir)
    .filter(
      (f) =>
        f.endsWith(".css") && !["tokens.css", "index.css", "shadow.css", "debug.css"].includes(f),
    )
    .sort();
  const stems = files.map((f) => f.replace(/\.css$/, ""));
  const byName = new Map<string, OptionalToken>();
  const conflicts: string[] = [];

  for (const file of files) {
    const css = fs.readFileSync(path.join(cssDir, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    // A property the file registers is its own working value, not something to set.
    const own = new Set([...css.matchAll(/@property\s+(--in-[\w-]+)/g)].map((m) => m[1]));
    const stem = file.replace(/\.css$/, "");
    for (const [name, fallback] of reads(css)) {
      if (known.has(name) || own.has(name)) continue;
      const entry = byName.get(name);
      if (!entry) {
        const owner = stems
          .filter((s) => name === `--in-${s}` || name.startsWith(`--in-${s}-`))
          .sort((a, b) => b.length - a.length)[0];
        byName.set(name, { name, fallback, readBy: [stem], kind: owner ? "component" : "role" });
      } else {
        if (entry.fallback !== fallback) {
          conflicts.push(
            `${name}: "${entry.fallback}" in ${entry.readBy[0] ?? ""}.css, "${fallback}" in ${file}`,
          );
        }
        if (!entry.readBy.includes(stem)) entry.readBy.push(stem);
      }
    }
  }
  const tokens = [...byName.values()].sort((a, b) => a.name.localeCompare(b.name));
  return { tokens, conflicts };
}

const code = (text: string): string => "`" + text + "`";

/** docs/tokens.md, whole. */
export function tokensDoc(): string {
  const { tokens } = optionalTokens();
  const roles = tokens.filter((t) => t.kind === "role");
  const components = tokens.filter((t) => t.kind === "component");
  const row = (cells: string[]): string => `| ${cells.join(" | ")} |`;
  return [
    "# Optional tokens",
    "",
    "Written by `pnpm tokens` from the stylesheets in `css/`. Do not edit it by hand: a test fails when it and the CSS disagree.",
    "",
    "The 40 system tokens in `css/tokens.css` set the whole look, and [DESIGN.md](../DESIGN.md) describes them. The tokens here are not defined anywhere. A stylesheet reads one with its fallback written beside it, `var(--in-overlay, var(--in-surface))`, so setting one changes that one thing and leaving it changes nothing.",
    "",
    "Set them where you set the 40: on `:root`, or on any element to change what is inside it.",
    "",
    "## Role tokens",
    "",
    "Read by more than one component.",
    "",
    row(["Token", "What it sets", "Until it is set", "Read by"]),
    row(["---", "---", "---", "---"]),
    ...roles.map((t) =>
      row([code(t.name), ROLES[t.name] ?? "", code(t.fallback), t.readBy.join(", ")]),
    ),
    "",
    "## Component tokens",
    "",
    "Each belongs to the component it is named after.",
    "",
    row(["Token", "Until it is set", "Read by"]),
    row(["---", "---", "---"]),
    ...components.map((t) => row([code(t.name), code(t.fallback), t.readBy.join(", ")])),
    "",
  ].join("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { tokens, conflicts } = optionalTokens();
  if (conflicts.length) {
    console.error(conflicts.join("\n"));
    process.exit(1);
  }
  fs.writeFileSync(tokensFile, tokensDoc());
  console.log(`docs/tokens.md  ${tokens.length} optional tokens`);
}
