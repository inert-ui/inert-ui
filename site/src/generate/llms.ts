// llms.txt: the docs as an index for language models, in the shape that
// llmstxt.org describes. A title, a summary, a few notes, then every group of
// the sidebar as a section, with a link and a description for each page.
//
// The starlight-llms-txt plugin writes llms-full.txt and llms-small.txt, and
// an llms.txt that only links those two. This one takes its place once the
// build has written it (astro.config.ts).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { llms as copy } from "../data/copy.ts";
import { sidebar } from "./sidebar.ts";

const docs = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../content/docs");

/** A page's description, from the top of its file. */
function description(slug: string): string {
  const file = [`${slug}.mdx`, `${slug}.md`, `${slug}/index.mdx`, `${slug}/index.md`]
    .map((name) => path.join(docs, name))
    .find((name) => fs.existsSync(name));
  if (!file) throw new Error(`llms.txt: there is no page for ${slug}`);
  const top = /^---\n([\s\S]*?)\n---/.exec(fs.readFileSync(file, "utf8"))?.[1] ?? "";
  const value = /^description:[ \t]*(.+)$/m.exec(top)?.[1]?.trim();
  if (!value) throw new Error(`llms.txt: ${slug} has no description`);
  return value.startsWith('"') ? (JSON.parse(value) as string) : value;
}

const item = (label: string, address: string, line: string): string =>
  `- [${label}](${address}): ${line}`;

/** The file's text. `site` is the address the site is served from, without a slash at its end. */
export function llms(site: string): string {
  const sections = sidebar.map((group) =>
    [
      `## ${group.label}`,
      "",
      ...group.items.map((page) =>
        item(page.label, `${site}/${page.slug}/`, description(page.slug)),
      ),
    ].join("\n"),
  );
  return [
    `# ${copy.title}`,
    `> ${copy.summary}`,
    copy.notes.map((note) => `- ${note}`).join("\n"),
    ...sections,
    [
      `## ${copy.full.label}`,
      "",
      ...copy.full.items.map((file) => item(file.label, `${site}${file.path}`, file.line)),
    ].join("\n"),
    [
      "## Optional",
      "",
      ...copy.optional.map((link) => item(link.label, link.href, link.line)),
    ].join("\n"),
    "",
  ].join("\n\n");
}
