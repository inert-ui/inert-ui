// One component page as MDX: what the descriptions, the snippet and the
// stylesheet say, with the sections a person wrote set between them. The
// order of sections is the one in site/README.md.
import { optionalTokens } from "../../../scripts/tokens.ts";
import fs from "node:fs";
import path from "node:path";
import { dataAttribute, type Description, type Kind } from "../../../components/describe.ts";
import { expandExamples } from "./examples.ts";
import { type Page, pages } from "./pages.ts";
import { plain } from "./plain.ts";
import { states } from "./states.ts";

export const LEVEL: Record<Kind, { name: string; line: string }> = {
  native: { name: "Native", line: "A native HTML element with styles." },
  enhanced: {
    name: "Enhancement",
    line: "Works in all supported browsers, with extra behaviour where the browser supports it.",
  },
  composed: {
    name: "Composed",
    line: "Built from several HTML elements and CSS, because HTML has no single element for it.",
  },
};

const MDN = "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/";

/** The sections a person writes, in the order the page shows them. */
const WRITTEN = ["Basic example", "Examples", "Keyboard", "Accessibility"] as const;

const code = (text: string): string => "`" + text + "`";

/** MDX reads `<` and `{` as its own. Outside code, they are escaped. */
export const mdx = (text: string): string =>
  text
    .split(/(`[^`]*`)/)
    .map((part, i) => (i % 2 ? part : part.replace(/[<{]/g, (c) => `\\${c}`)))
    .join("");

/** A table cell: one line, and no bar that would end the cell. */
const cell = (text: string): string => mdx(text).replaceAll("|", "\\|").replaceAll("\n", " ");

const table = (head: readonly string[], rows: readonly (readonly string[])[]): string =>
  [
    `| ${head.join(" | ")} |`,
    `|${head.map(() => "---").join("|")}|`,
    ...rows.map((row) => `| ${row.join(" | ")} |`),
  ].join("\n");

/** The first sentence, without code marks: the line a search result shows. */
export const oneLine = (summary: string): string =>
  (/^.*?[.:](?=\s|$)/.exec(summary)?.[0] ?? summary).replaceAll("`", "").replace(/:$/, ".");

/**
 * The page's description in a search result and in llms.txt: the opening a
 * person wrote, in whole sentences, up to 200 characters. A search result
 * shows about 160 and cuts the rest. A page without an opening has its
 * summary's first sentence.
 */
export function inSearch(intro: string, summary: string): string {
  const [first = ""] = intro.split(/\n\s*\n/);
  const sentences = plain(first)
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=\.)\s+/);
  let line = "";
  for (const sentence of sentences) {
    if (line && line.length + sentence.length + 1 > 200) break;
    line = line ? `${line} ${sentence}` : sentence;
  }
  return line || oneLine(summary);
}

/** What a person wrote for a page: an introduction, then sections under `## ` headings. */
interface Written {
  intro: string;
  sections: Map<string, string>;
}

/** What each optional variable falls back to, as the stylesheets have it. */
const FALLBACKS = new Map(optionalTokens().tokens.map((token) => [token.name, token.fallback]));

function written(file: string): Written {
  const sections = new Map<string, string>();
  if (!fs.existsSync(file)) return { intro: "", sections };
  const [intro = "", ...parts] = expandExamples(fs.readFileSync(file, "utf8"), file).split(/^## /m);
  for (const part of parts) {
    const end = part.indexOf("\n");
    sections.set(part.slice(0, end).trim(), part.slice(end + 1).trim());
  }
  return { intro: intro.trim(), sections };
}

function props(d: Description): string[][] {
  const head = d.head;
  return [
    ...Object.entries(d.variants ?? {}).map(([prop, v]) => [code(prop), "–", cell(v.doc)]),
    ...Object.entries(d.wires ?? {}).map(([prop, w]) => [code(prop), "–", cell(w.doc)]),
    ...Object.entries(d.parts ?? {}).map(([prop, p]) => [code(prop), "–", cell(p.doc)]),
    ...(d.label ? [[code(d.label.prop), "–", cell(d.label.doc)]] : []),
    ...Object.entries(head?.parts ?? {}).map(([prop, p]) => [code(prop), "–", cell(p.doc)]),
    ...(d.opens ? [[code(d.opens.prop), "–", cell(d.opens.doc)]] : []),
    ...Object.entries(d.callbacks ?? {}).map(([prop, c]) => [code(prop), "–", cell(c.doc)]),
    ...Object.entries(d.composed?.props ?? {}).map(([prop, doc]) => [
      code(prop),
      /Defaults to ([^.]+)\./.exec(doc)?.[1] ?? "–",
      cell(doc),
    ]),
  ];
}

/** "`inTitle` or `inDescription`" */
const either = (names: readonly string[]): string => names.map(code).join(" or ");

/** What the component prints, row by row: the class or attribute, and when and why it is there. */
function prints(d: Description): string[][] {
  const classes = d.builds ? `${d.builds.class} ${d.class}` : d.class;
  const head = d.head;
  const headProps = Object.keys(head?.parts ?? {});
  const headElement = code(`<${head?.element ?? ""}>`);
  return [
    [code(`class="${classes}"`), `Always printed. Your own ${code("class")} is added to it.`],
    ...Object.entries(d.attrs ?? {}).map(([name, value]) => [
      code(value === "" ? name : `${name}="${value}"`),
      "Printed by default. The value you pass replaces it.",
    ]),
    ...Object.entries(d.variants ?? {}).map(([prop, v]) => [
      code(dataAttribute(prop)),
      `Set by ${code(prop)}: ${v.values.map((value) => code(`"${value}"`)).join(", ")}. Not printed when the prop is not set.`,
    ]),
    ...Object.entries(d.wires ?? {}).flatMap(([prop, w]) =>
      Object.entries(w.attrs).map(([name, value]) => [
        code(value === "$id" ? name : `${name}="${value}"`),
        value === "$id"
          ? `Set by ${code(prop)} on the trigger element. Its value is the ${code("id")} of the ${d.name}.`
          : `Set by ${code(prop)} on the trigger element.`,
      ]),
    ),
    ...Object.entries(d.parts ?? {}).map(([prop, p]) => [
      code(`<${p.element} class="${p.class}">`),
      `Printed ${p.place === "before" ? "before" : "after"} the control when ${code(prop)} is set.`,
    ]),
    ...(d.label
      ? [
          [
            code(`<label class="${d.label.class}">`),
            `Wraps the control and its label text when ${code(d.label.prop)} is set.`,
          ],
        ]
      : []),
    ...(head
      ? [
          [
            code(`<${head.element}${head.class ? ` class="${head.class}"` : ""}>`),
            `Printed first when ${either(headProps)} is set.`,
          ],
        ]
      : []),
    ...Object.entries(head?.parts ?? {}).flatMap(([prop, p]) => [
      ...(p.element
        ? [[code(`<${p.element}>`), `Printed inside the ${headElement} when ${code(prop)} is set.`]]
        : []),
      ...(p.names
        ? [
            [
              code(p.names),
              `Set by ${code(prop)} to the ${code("id")} of the ${code(`<${p.element ?? ""}>`)}. Not added when you pass your own.`,
            ],
          ]
        : []),
    ]),
    ...(head?.body
      ? [
          [
            code(`<${head.body.element} class="${head.body.class}">`),
            `Wraps the children when ${either(headProps)} is set.`,
          ],
        ]
      : []),
    ...(head?.close
      ? [
          [
            code(`<button class="${head.close.class}">`),
            `A close button named "${head.close.label}". Printed last in the markup when ${either(headProps)} is set, and positioned in the top corner.`,
          ],
        ]
      : []),
  ];
}

/** The variables that belong to these components, each with what is used when it is not set. */
function variables(css: string, own: readonly string[]): string[][] {
  const names = [
    ...new Set([...css.matchAll(/var\(\s*(--in-[a-z0-9-]+)/g)].map((m) => m[1] ?? "")),
  ];
  // A value a stylesheet registers is its own working value, not one to set.
  const working = new Set([...css.matchAll(/@property\s+(--in-[a-z0-9-]+)/g)].map((m) => m[1]));
  return names
    .filter((name) => !working.has(name))
    .filter((name) => own.some((o) => name === `--in-${o}` || name.startsWith(`--in-${o}-`)))
    .map((name) => {
      // `var(--in-button-radius, var(--in-radius))`: the second is the default.
      const fallback = FALLBACKS.get(name);
      return [
        code(name),
        fallback ? code(fallback.replace(/^var\((--in-[a-z0-9-]+)\)$/, "$1")) : "–",
      ];
    });
}

function api(d: Description, summary: boolean): string {
  const rows = props(d);
  const state = states(d);
  const printed = prints(d);
  const element = `[${code(`<${d.element}>`)}](${MDN}${d.element})`;
  // A part with nothing of its own is two lines, not three tables.
  if (!d.prints && !rows.length && printed.length === 1 && !state.length) {
    const classes = d.builds ? `${d.builds.class} ${d.class}` : d.class;
    return [
      `### ${d.name}`,
      mdx(d.summary),
      `Prints ${code(`<${d.element} class="${classes}">`)} and accepts all attributes of ${element}. It has no props of its own.`,
    ].join("\n\n");
  }
  return [
    `### ${d.name}`,
    ...(summary ? [mdx(d.summary)] : []),
    d.prints
      ? `Prints ${mdx(d.prints)}.`
      : `Prints a ${element} element and accepts all of its attributes.`,
    "#### Props",
    rows.length ? table(["Prop", "Default", "Description"], rows) : "It has no props of its own.",
    ...(d.prints
      ? []
      : [
          "#### Markup",
          "The classes and attributes the component prints. Use the same ones in plain HTML.",
          table(["Class or attribute", "Description"], printed),
        ]),
    ...(state.length
      ? [
          "#### States",
          "Use these selectors to style each state.",
          table(
            ["State", "Selector"],
            state.map(([name, selector]) => [name, code(selector)]),
          ),
        ]
      : []),
  ].join("\n\n");
}

const RELATION = {
  spec: "Spec",
  reference: "Reference",
  follows: "Follows",
  differs: "Differs from",
};

export interface Sources {
  descriptions: readonly Description[];
  /** The folder of the library's stylesheets. */
  css: string;
  snippets: string;
  written: string;
}

export function componentPage(page: Page, from: Sources): string {
  const all = page.components.map((name) => {
    const d = from.descriptions.find((x) => x.name === name);
    if (!d) throw new Error(`${page.name}: there is no component named ${name}`);
    return d;
  });
  const [first] = all;
  if (!first) throw new Error(`${page.name}: a page documents at least one component`);
  const level = LEVEL[page.kind ?? first.kind];
  const snippet = fs.readFileSync(path.join(from.snippets, `${page.name}.html`), "utf8").trim();
  const { intro, sections } = written(path.join(from.written, `${page.name}.mdx`));
  for (const name of sections.keys()) {
    if (!(WRITTEN as readonly string[]).includes(name)) {
      throw new Error(`${page.name}.mdx: "${name}" is not a section of a component page`);
    }
  }
  const section = (name: (typeof WRITTEN)[number], lead: readonly string[] = []): string[] => {
    const text = sections.get(name);
    return text ? [`## ${name}`, ...lead, text] : [];
  };

  const sheets = [...new Set(all.map((d) => d.css))];
  const css = sheets.map((file) => fs.readFileSync(path.join(from.css, file), "utf8")).join("\n");
  const owners = [...new Set(all.map((d) => d.class.slice(3)))];
  const vars = variables(css, owners);
  const standards = all.flatMap((d) => d.standards ?? []);
  const seen = new Set<string>();

  return [
    "---",
    `title: ${page.title}`,
    `description: ${JSON.stringify(inSearch(intro, page.summary ?? first.summary))}`,
    "---",
    "{/* Made by site/src/generate from components/, snippets/ and css/. Not kept in the repository. */}",
    'import { Tabs, TabItem } from "@astrojs/starlight/components";',
    'import Demo from "../../../../components/docs/Demo.astro";',
    'import Level from "../../../../components/docs/Level.astro";',
    `<Level name="${level.name}" line="${level.line}" />`,
    intro || mdx(first.summary),
    `<Demo name="${page.name}" />`,
    ...section("Basic example"),
    "## Plain HTML",
    `The markup to use without a framework.${
      / id="/.test(snippet)
        ? ` If you change an ${code("id")}, change the attributes that refer to it as well.`
        : ""
    }`,
    "```html\n" + snippet + "\n```",
    "## Styling",
    ...(vars.length
      ? [
          "Set these variables to change this component only. The default is what the component uses when the variable is not set.",
          table(["Variable", "Default"], vars),
          "Everything else comes from the [shared variables](/docs/styling/).",
        ]
      : [
          "This component has no variables of its own. It is styled by the [shared variables](/docs/styling/).",
        ]),
    ...section("Examples", [
      "Examples without framework tabs use React syntax. [Frameworks](/docs/frameworks/) lists what differs in Solid, Astro, Svelte and Vue.",
    ]),
    ...section("Keyboard"),
    ...section("Accessibility"),
    "## Component API",
    // The page opens with what its own component is. A part is introduced here.
    ...all.map((d, i) => api(d, i > 0)),
    ...(standards.length
      ? [
          "## Standards",
          standards
            .filter((s) => !seen.has(s.url) && seen.add(s.url))
            .map(
              (s) =>
                `- ${RELATION[s.relation]}: [${mdx(s.title)}](${s.url})${s.why ? `. ${mdx(s.why)}` : ""}`,
            )
            .join("\n"),
        ]
      : []),
    "",
  ].join("\n\n");
}

/** The list of every component, in alphabetical order, with its level. */
export function listPage(descriptions: readonly Description[]): string {
  const rows = [...pages]
    .sort((a, b) => a.title.localeCompare(b.title))
    .map((p) => {
      const d = descriptions.find((x) => x.name === p.components[0]);
      if (!d) throw new Error(`${p.name}: there is no component named ${p.components[0] ?? ""}`);
      return [
        `[${p.title}](/docs/components/${p.name}/)`,
        LEVEL[p.kind ?? d.kind].name,
        cell(oneLine(p.summary ?? d.summary)),
      ];
    });
  return [
    "---",
    "title: Components",
    "description: All components, with the level of each.",
    "---",
    "Each component has a page with its examples, plain HTML, variables and API. The level says how the component is built:",
    Object.values(LEVEL)
      .map((l) => `- **${l.name}.** ${l.line}`)
      .join("\n"),
    table(["Component", "Level", "Description"], rows),
    "",
  ].join("\n\n");
}
