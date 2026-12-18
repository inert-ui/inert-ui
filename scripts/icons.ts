// The icons the Icon component ships. Each is a file in icons/, as its set
// publishes it, and css/icon.css draws it as a mask. This writes the rules
// between the two marks in that file, one for each icon:
//
//   pnpm icons
//
// To add an icon, copy its SVG into icons/, run this, and add its name to the
// description in components/icon.ts. A test keeps the three in step.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { cssDir, root } from "./paths.ts";

export const iconsDir = path.join(root, "icons");
const START = "/* icons:start. Written by `pnpm icons` from the files in icons/. Not by hand. */";
const END = "/* icons:end */";

/** The names, in the order of the alphabet: the file names without `.svg`. */
export function iconNames(): string[] {
  return fs
    .readdirSync(iconsDir)
    .filter((file) => file.endsWith(".svg"))
    .map((file) => file.replace(/\.svg$/, ""))
    .sort();
}

/**
 * An SVG file as a `url()` a stylesheet can hold. Only what draws is kept:
 * the view box and what is inside the root element. A mask reads no colour,
 * so no fill is written.
 */
export function dataUrl(svg: string): string {
  const viewBox = /viewBox="([^"]+)"/.exec(svg)?.[1];
  const inner = /<svg[^>]*>([\s\S]*)<\/svg>/.exec(svg)?.[1]?.trim();
  if (!viewBox || !inner) throw new Error("not an SVG with a viewBox");
  const markup = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${viewBox}'>${inner.replaceAll('"', "'")}</svg>`;
  return `url("data:image/svg+xml,${markup.replaceAll("<", "%3C").replaceAll(">", "%3E").replaceAll("#", "%23")}")`;
}

/** The rules for every icon, indented as they sit in the layer. */
export function iconRules(): string {
  return iconNames()
    .map((name) => {
      const svg = fs.readFileSync(path.join(iconsDir, `${name}.svg`), "utf8");
      return `  :where(.in-icon[data-name="${name}"]) {\n    mask-image: ${dataUrl(svg)};\n  }`;
    })
    .join("\n\n");
}

/** The stylesheet with the rules between its two marks replaced. */
export function withIcons(css: string): string {
  const from = css.indexOf(START);
  const to = css.indexOf(END);
  if (from < 0 || to < from) throw new Error("css/icon.css has lost its marks");
  return `${css.slice(0, from)}${START}\n${iconRules()}\n\n  ${css.slice(to)}`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = path.join(cssDir, "icon.css");
  fs.writeFileSync(file, withIcons(fs.readFileSync(file, "utf8")));
  console.log(`css/icon.css: ${iconNames().length} icons`);
}
