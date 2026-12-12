// Writes the pages that are worked out from the library: one per component,
// the list of them, the Cheatsheet, the variables on the Styling page, and
// the FAQ from its questions.
// They are written before Starlight reads its content and are not kept in
// the repository, so a page cannot disagree with the package.
import { optionalTokens, ROLES } from "../../../scripts/tokens.ts";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { descriptions } from "../../../components/index.ts";
import { page as faq, questions } from "../data/questions.ts";
import { componentPage, listPage, mdx } from "./component-page.ts";
import { pages } from "./pages.ts";

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const root = path.resolve(site, "..");
const docs = path.join(site, "src/content/docs/docs");
const written = path.join(site, "src/written");

/** The groups of DESIGN.md that hold the 40 variables, as it names them. */
const GROUPS = /^## (Colour|Type|Size|Shape|Depth|Motion|State) \(\d+\)$/;

/** DESIGN.md's tables of variables, a heading lower, as the Styling page shows them. */
function variables(): string {
  const parts = fs.readFileSync(path.join(root, "DESIGN.md"), "utf8").split(/^(?=## )/m);
  const groups = parts.filter((part) => GROUPS.test(part.slice(0, part.indexOf("\n"))));
  if (groups.length !== 7) throw new Error("DESIGN.md no longer has its seven groups of variables");
  // DESIGN.md is written for someone restyling by hand; the page calls them variables throughout.
  return groups
    .map((part) => mdx(`#${part.trim()}`).replace(/^\| Token \|/m, "| Variable |"))
    .join("\n\n");
}

/** The role variables: read by several components, each with what is used until it is set. */
function optional(): string {
  const { tokens } = optionalTokens();
  const rows = tokens
    .filter((token) => token.kind === "role")
    .map((token) => `| \`${token.name}\` | ${ROLES[token.name] ?? ""} | \`${token.fallback}\` |`);
  return ["| Variable | What it sets | Until it is set |", "|---|---|---|", ...rows].join("\n");
}

function fill(template: string, marks: Record<string, string>): string {
  let text = fs.readFileSync(path.join(written, template), "utf8");
  for (const [mark, value] of Object.entries(marks)) {
    const line = `{/* ${mark} */}`;
    if (!text.includes(line)) throw new Error(`${template} has lost its ${line} line`);
    text = text.replace(line, () => value);
  }
  return text;
}

/** CHEATSHEET.md as a page: its own title becomes the page's. */
function cheatsheet(): string {
  const text = fs.readFileSync(path.join(root, "CHEATSHEET.md"), "utf8");
  const body = text.slice(text.indexOf("\n## "));
  return [
    "---",
    "title: Cheatsheet",
    "description: One page with every component, for you or your agent.",
    "---",
    body.trim(),
    "",
  ].join("\n");
}

/** The FAQ: each question a heading, with its answer under it. */
function questionsPage(): string {
  return [
    "---",
    `title: ${faq.title}`,
    `description: ${JSON.stringify(faq.description)}`,
    "---",
    ...questions.map(({ question, answer }) => `## ${question}\n\n${answer}`),
    "",
  ].join("\n\n");
}

export function generate(): void {
  const components = path.join(docs, "components");
  fs.rmSync(components, { recursive: true, force: true });
  fs.mkdirSync(components, { recursive: true });
  const from = {
    descriptions,
    css: path.join(root, "css"),
    snippets: path.join(root, "snippets"),
    written: path.join(written, "components"),
  };
  for (const page of pages) {
    fs.writeFileSync(path.join(components, `${page.name}.mdx`), componentPage(page, from));
  }
  fs.writeFileSync(path.join(components, "index.md"), listPage(descriptions));
  fs.writeFileSync(path.join(docs, "cheatsheet.md"), cheatsheet());
  fs.writeFileSync(path.join(docs, "faq.md"), questionsPage());
  fs.writeFileSync(
    path.join(docs, "styling.mdx"),
    fill("styling.mdx", {
      variables: variables(),
      optional: optional(),
      ledger:
        "```css\n" + fs.readFileSync(path.join(root, "themes/ledger.css"), "utf8").trim() + "\n```",
    }),
  );
}
