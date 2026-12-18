// Writes CHEATSHEET.md: the fixed text in generator/cheatsheet.md, with a
// table worked out from the descriptions, of every component, what it prints
// and what it takes. A test fails if the file is stale.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { code, dataAttribute, type Description } from "../components/describe.ts";
import { descriptions } from "../components/index.ts";
import { snippets } from "../scripts/page.ts";
import { root } from "../scripts/paths.ts";

const GIVES = {
  value: "the new value, a string",
  checked: "true or false",
  open: "true or false",
} as const;

export const cheatsheetFile = path.join(root, "CHEATSHEET.md");

/** The line in generator/cheatsheet.md where the table of components goes. */
const TABLE = "<!-- components -->";

/** The line where the plain HTML of each component goes, from snippets/. */
const HTML = "<!-- html -->";

const title = (name: string): string =>
  name
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

function prints(d: Description): string {
  if (d.prints) return d.prints;
  const classes = d.builds ? `${d.builds.class} ${d.class}` : d.class;
  const attrs = Object.entries(d.attrs ?? {})
    .map(([name, value]) => (value === "" ? ` ${name}` : ` ${name}="${value}"`))
    .join("");
  return code(`<${d.element} class="${classes}"${attrs}>`);
}

function props(d: Description): string {
  const lines = [
    ...Object.entries(d.variants ?? {}).map(
      ([prop, v]) =>
        `${code(prop)}: ${v.values.map((value) => code(`"${value}"`)).join(", ")} → ${code(dataAttribute(prop))}`,
    ),
    ...Object.entries(d.wires ?? {}).map(([prop]) => `${code(prop)}: an element; wired for you`),
    ...Object.entries(d.parts ?? {}).map(
      ([prop, p]) => `${code(prop)}: content → ${code(`<${p.element} class="${p.class}">`)}`,
    ),
    ...(d.label
      ? [
          `${code(d.label.prop)}: text → the control inside ${code(`<label class="${d.label.class}">`)}${d.label.place === "before" ? ", after the text" : ""}`,
        ]
      : []),
    ...Object.entries(d.head?.parts ?? {}).map(
      ([prop, p]) =>
        `${code(prop)}: content → ${code(`<${p.element ?? d.head?.element ?? ""}>`)}${p.names ? `, and ${code(p.names)} on the ${d.name}` : ""}`,
    ),
    ...(d.opens
      ? [`${code(d.opens.prop)}: true or false; opens and closes it from code, and needs script`]
      : []),
    ...Object.entries(d.callbacks ?? {}).map(
      ([prop, c]) => `${code(prop)}: called with ${GIVES[c.read]}`,
    ),
    ...Object.entries(d.composed?.props ?? {}).map(
      ([prop, text]) => `${code(prop)}: ${text.charAt(0).toLowerCase()}${text.slice(1)}`,
    ),
  ];
  return lines.length ? lines.join("<br>") : "none of its own";
}

export function cheatsheet(): string {
  const rows = descriptions
    .map(
      (d) =>
        `| ${code(d.name)} | ${prints(d)} | ${props(d)} | ${d.summary.replaceAll("|", "\\|")} |`,
    )
    .join("\n");

  // The fixed text is an ordinary Markdown file. Only the table is worked out.
  const text = fs.readFileSync(path.join(root, "generator", "cheatsheet.md"), "utf8");
  for (const mark of [TABLE, HTML]) {
    if (!text.includes(mark)) throw new Error(`generator/cheatsheet.md has lost its ${mark} line`);
  }
  const html = snippets()
    .map(({ name, html: markup }) => `### ${title(name)}\n\n\`\`\`html\n${markup}\n\`\`\``)
    .join("\n\n");
  return text.replace(TABLE, rows).replace(HTML, html);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(cheatsheetFile, cheatsheet());
  console.log("CHEATSHEET.md written");
}
