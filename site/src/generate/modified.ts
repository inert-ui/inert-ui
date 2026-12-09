// When a page last changed, for the sitemap: the date of the last commit that
// touched the files the page is made from. A search engine uses the date to
// decide what to read again, and trusts it only while it is true, so a clone
// without its history gives no date at all.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { descriptions } from "../../../components/index.ts";
import { pages } from "./pages.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function git(...args: string[]): string {
  try {
    return execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: "pipe" }).trim();
  } catch {
    return "";
  }
}

/** A checkout of the last commit only would date every page by that commit. */
const history = git("rev-parse", "--is-shallow-repository") === "false";

/** The files a page is made from, from the repository's root. `route` is "" for the home page. */
function sources(route: string): string[] {
  if (route === "") {
    return ["site/src/content/docs/index.mdx", "site/src/components/home", "site/src/data"];
  }
  if (route === "docs/cheatsheet") return ["CHEATSHEET.md"];
  if (route === "docs/faq") return ["site/src/data/questions.ts"];
  if (route === "docs/styling") {
    return ["site/src/written/styling.mdx", "DESIGN.md", "themes/ledger.css"];
  }
  if (route === "docs/components") return ["components", "site/src/generate/pages.ts"];
  const page = pages.find((p) => route === `docs/components/${p.name}`);
  if (page) {
    const sheets = descriptions.filter((d) => page.components.includes(d.name)).map((d) => d.css);
    return [
      `site/src/written/components/${page.name}.mdx`,
      `snippets/${page.name}.html`,
      ...new Set(sheets.map((sheet) => `css/${sheet}`)),
    ];
  }
  const file = `site/src/content/docs/${route}`;
  return [`${file}.mdx`, `${file}.md`, `${file}/index.mdx`, `${file}/index.md`];
}

/** The date a page last changed, or nothing when it cannot be known. */
export function modified(address: string): string | undefined {
  if (!history) return undefined;
  const route = new URL(address).pathname.replace(/^\/|\/$/g, "");
  const files = sources(route).filter((file) => fs.existsSync(path.join(root, file)));
  if (!files.length) return undefined;
  return git("log", "-1", "--format=%cI", "--", ...files) || undefined;
}
