// Wraps an html/ fixture fragment in a page. The dev server, the browser tests
// and the screenshot script all use it, so all three see the same thing.
// The shell's own styles are in shell.css, beside this file.
import fs from "node:fs";
import path from "node:path";
import { cssDir, htmlDir, snippetsDir } from "./paths.ts";

/**
 * Which stylesheet a page links.
 * - source: css/index.css, unbundled. No build step; what `pnpm dev` uses.
 * - dist: the built bundle. What the browser tests use.
 * - min: the minified bundle.
 */
export type CssMode = "source" | "dist" | "min";

export const cssMode = (value: string | undefined, fallback: CssMode): CssMode =>
  value === "source" || value === "dist" || value === "min" ? value : fallback;

export interface PageOptions {
  nav?: string[];
  mode?: CssMode;
  /** Stands in for a consumer's own stylesheet: it loads after the library, as theirs would. */
  css?: string;
  /** Link every file separately, last first, to prove that load order does not matter. */
  reverse?: boolean;
  /** A theme from themes/, loaded after the library as a consumer's would be. */
  theme?: string;
  /** Also load the opt-in debug stylesheet. */
  debug?: boolean;
}

export const fixtures = (): string[] =>
  fs
    .readdirSync(htmlDir)
    .filter((f) => f.endsWith(".html"))
    .map((f) => f.replace(/\.html$/, ""))
    .sort();

/** The page's own styles: an ordinary stylesheet, read on every request. */
const shellCss = (): string => fs.readFileSync(path.join(import.meta.dirname, "shell.css"), "utf8");

function stylesheets(mode: CssMode, reverse: boolean): string {
  const link = (href: string) => `<link rel="stylesheet" href="${href}">`;
  if (reverse) {
    const dir = mode === "source" ? "/css" : "/dist/css";
    return fs
      .readdirSync(cssDir)
      .filter((f) => f.endsWith(".css") && f !== "index.css" && f !== "debug.css")
      .sort()
      .reverse()
      .map((f) => link(`${dir}/${f}`))
      .join("\n");
  }
  // The icons are a stylesheet of their own, so a page that draws one links it, as these do.
  if (mode === "source") return [link("/css/index.css"), link("/css/icon.css")].join("\n");
  return [
    link(mode === "min" ? "/dist/inert-ui.min.css" : "/dist/inert-ui.css"),
    link("/dist/css/icon.css"),
  ].join("\n");
}

export function page(name: string, fragment: string, options: PageOptions = {}): string {
  const { nav = [], mode = "source", css = "", reverse = false, debug = false } = options;
  const theme = options.theme && /^[\w-]+$/.test(options.theme) ? options.theme : "";
  const query = theme ? `?theme=${theme}` : "";
  const links = nav
    .map((n) => `<a href="/${n}${query}"${n === name ? ' aria-current="page"' : ""}>${n}</a>`)
    .join(" ");
  const switchTheme = theme
    ? `<a href="?">default theme</a>`
    : `<a href="?theme=ledger">ledger theme</a>`;
  const extra = [
    debug
      ? `<link rel="stylesheet" href="${mode === "source" ? "/css" : "/dist/css"}/debug.css">`
      : "",
    theme ? `<link rel="stylesheet" href="/themes/${theme}.css">` : "",
  ]
    .filter(Boolean)
    .join("\n");
  const consumer = css ? `\n<style id="consumer">${css.replace(/</g, "")}</style>` : "";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name} · inert-ui</title>
${stylesheets(mode, reverse)}
${extra}
<style>${shellCss()}</style>${consumer}
</head>
<body>
<div class="shell-bar">
  <strong>inert-ui</strong> ${links} <span>·</span> ${switchTheme}
  <fieldset>
    <legend hidden>Colour scheme</legend>
    <label><input type="radio" name="scheme" id="scheme-auto" checked> Auto</label>
    <label><input type="radio" name="scheme" id="scheme-light"> Light</label>
    <label><input type="radio" name="scheme" id="scheme-dark"> Dark</label>
  </fieldset>
</div>
<main>
${fragment}
</main>
</body>
</html>
`;
}

/** The copy-paste snippets, by name. */
export const snippets = (): { name: string; html: string }[] =>
  fs
    .readdirSync(snippetsDir)
    .filter((f) => f.endsWith(".html"))
    .sort()
    .map((f) => ({
      name: f.replace(/\.html$/, ""),
      html: fs.readFileSync(path.join(snippetsDir, f), "utf8").trim(),
    }));

/** Every snippet on one page, as someone would paste them: for the tests and for a look. */
export const SNIPPETS_PAGE = "snippets";

function snippetsFragment(): string {
  return snippets()
    .map(({ name, html }) => `<section>\n<h2>${name}</h2>\n${html}\n</section>`)
    .join("\n\n");
}

export function fixturePage(name: string, options: PageOptions = {}): string | null {
  if (name === SNIPPETS_PAGE) {
    return page(name, snippetsFragment(), { nav: [...fixtures(), SNIPPETS_PAGE], ...options });
  }
  const file = path.join(htmlDir, `${name}.html`);
  if (!/^[\w-]+$/.test(name) || !fs.existsSync(file)) return null;
  return page(name, fs.readFileSync(file, "utf8"), {
    nav: fixtures(),
    ...options,
  });
}
