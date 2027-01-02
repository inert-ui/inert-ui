// The descriptions are the single source for every framework. They are checked
// before anything is generated from them.
import fs from "node:fs";
import path from "node:path";
import { expect, test } from "vitest";
import { component, dataAttribute } from "../../components/describe.ts";
import { descriptions } from "../../components/index.ts";
import { validate } from "../../components/validate.ts";
import { cheatsheet, cheatsheetFile } from "../../generator/cheatsheet.ts";
import { commands } from "../../generator/runtime/commands.js";
import { snippets } from "../../scripts/page.ts";
import { cssDir, root } from "../../scripts/paths.ts";

test("every description is valid", () => {
  expect(validate(descriptions)).toEqual([]);
});

test("a prefixed prop maps to a data attribute", () => {
  expect(dataAttribute("inVariant")).toBe("data-variant");
  expect(dataAttribute("inSize")).toBe("data-size");
  expect(dataAttribute("inLabelSide")).toBe("data-label-side");
});

test("the checks catch a wrong description", () => {
  const wrong = component({
    name: "button",
    kind: "native",
    summary: "",
    element: "button",
    class: "in-button",
    css: "button.css",
    variants: { inVariant: { values: ["primary", "loud"], doc: "" } },
    wires: { inTrigger: { place: "before", attrs: { command: "show-modal" }, doc: "" } },
  });
  const problems = validate([wrong]);
  expect(problems).toHaveLength(3);
  expect(problems.join("\n")).toMatch(/PascalCase/);
  expect(problems.join("\n")).toMatch(/inVariant="loud" has no rule/);
  expect(problems.join("\n")).toMatch(/never uses "\$id"/);

  const missing = validate([{ ...wrong, name: "Chart", css: "chart.css", class: "in-chart" }]);
  expect(missing).toEqual(["Chart: css/chart.css does not exist"]);

  // A prop that takes any whole number needs a stylesheet that reads the attribute as one.
  const count = validate([
    {
      ...wrong,
      name: "Button",
      variants: { inSize: { values: ["sm"], whole: true, doc: "" } },
      wires: {},
    },
  ]);
  expect(count).toEqual([
    "Button: inSize takes any whole number, and the CSS never reads data-size as one",
  ]);
});

test("the checks catch a wrong standard", () => {
  const base = component({
    name: "Thing",
    kind: "native",
    summary: "",
    element: "button",
    class: "in-button",
    css: "button.css",
  });
  const problems = validate([
    {
      ...base,
      standards: [
        {
          url: "https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/",
          title: "",
          relation: "differs",
        },
        { url: "https://example.com/button", title: "", relation: "reference", why: "Because." },
      ],
    },
  ]);
  expect(problems).toHaveLength(4);
  expect(problems.join("\n")).toMatch(/differs and does not say why/);
  expect(problems.join("\n")).toMatch(/example\.com\/button is not on an allowed site/);
  expect(problems.join("\n")).toMatch(/gives a reason but does not differ/);
  expect(problems.join("\n")).toMatch(/first standard is the spec/);
});

/** Parts of another component: their page is that component's, so they link to nothing of their own. */
const PARTS = new Set([
  "DialogHeader",
  "DialogBody",
  "DialogFooter",
  "DetailsContent",
  "TableScroll",
  "TabPanel",
  "InputGroupText",
  "StatChange",
  "StatIcon",
  "TimelineItem",
  "Step",
  "ChatBubble",
  "SidebarGroup",
]);

test("every component but a part links to the spec of what it prints", () => {
  for (const d of descriptions) {
    if (PARTS.has(d.name)) expect(d.standards, d.name).toBeUndefined();
    else expect(d.standards?.[0]?.relation, d.name).toBe("spec");
  }
});

test("CHEATSHEET.md is up to date and lists every component", () => {
  const onDisk = fs.readFileSync(cheatsheetFile, "utf8");
  expect(onDisk === cheatsheet(), "run `pnpm generate` and commit CHEATSHEET.md").toBe(true);
  for (const d of descriptions) expect(onDisk, d.name).toContain(`| \`${d.name}\` |`);
});

/**
 * Components an example may use that are the framework's, not ours: Solid's
 * control flow, and Astro's Fragment for a slot that holds several elements.
 */
const FRAMEWORK = new Set(["Show", "For", "Loading", "Fragment"]);

/** Every component's name, and every `in` prop and callback any of them takes. */
const names = new Set(descriptions.map((d) => d.name));
const props = new Set(
  descriptions.flatMap((d) => [
    ...Object.keys(d.variants ?? {}),
    ...Object.keys(d.callbacks ?? {}),
    ...(d.opens ? [d.opens.prop] : []),
    ...Object.keys(d.wires ?? {}),
    ...Object.keys(d.parts ?? {}),
    ...(d.label ? [d.label.prop] : []),
    ...Object.keys(d.head?.parts ?? {}),
    ...Object.keys(d.composed?.props ?? {}),
  ]),
);

// The skills are instructions an agent will follow, so what they name must exist.
test("every skill has a name and a description, and names only real components and props", () => {
  const dir = path.join(root, "skills");
  const skills = fs.readdirSync(dir);
  expect(skills.sort()).toEqual([
    "inert-ui",
    "inert-ui-astro",
    "inert-ui-forms",
    "inert-ui-html",
    "inert-ui-htmx",
    "inert-ui-solid",
    "inert-ui-svelte",
    "inert-ui-theme",
    "inert-ui-vue",
    "inert-ui-web-components",
  ]);
  for (const skill of skills) {
    const text = fs.readFileSync(path.join(dir, skill, "SKILL.md"), "utf8");
    expect(text, skill).toMatch(new RegExp(`^---\\nname: ${skill}\\ndescription: .{40,}\\n---\\n`));
    // Every example, whatever framework it is written for.
    const code = [...text.matchAll(/```(?:tsx|astro|svelte|vue)\n([\s\S]*?)```/g)]
      .map((m) => m[1] ?? "")
      .join("\n");
    const used = [...code.matchAll(/<([A-Z][A-Za-z]+)/g)].flatMap((m) => (m[1] ? [m[1]] : []));
    expect(
      [...new Set(used)].filter((name) => !names.has(name) && !FRAMEWORK.has(name)),
      `${skill}: components`,
    ).toEqual([]);
    const usedProps = [...code.matchAll(/\b((?:onIn|in)[A-Z][A-Za-z]+)=/g)].flatMap((m) =>
      m[1] ? [m[1]] : [],
    );
    expect(
      [...new Set(usedProps)].filter((name) => !props.has(name)),
      `${skill}: props`,
    ).toEqual([]);
  }
});

/**
 * What an example names that the library does not have: a component, a prop
 * written `inVariant=`, and in a Vue template a slot written `#inTrigger` and
 * a listener written `@in-value-change`.
 */
function strangers(code: string): string[] {
  const found = (pattern: RegExp) =>
    [...code.matchAll(pattern)].flatMap((m) => (m[1] ? [m[1]] : []));
  const heard = (listener: string) =>
    `on${listener.replace(/(?:^|-)([a-z])/g, (_, letter: string) => letter.toUpperCase())}`;
  return [
    ...found(/<([A-Z][A-Za-z]+)/g).filter((name) => !names.has(name) && !FRAMEWORK.has(name)),
    ...found(/\b((?:onIn|in)[A-Z][A-Za-z]+)=/g).filter((name) => !props.has(name)),
    ...found(/#(in[A-Z][A-Za-z]+)/g).filter((name) => !props.has(name)),
    ...found(/@(in(?:-[a-z]+)+)/g).filter((listener) => !props.has(heard(listener))),
  ];
}

// A component's page is copied from, in five frameworks, so its examples are held to the descriptions too.
test("every example on a component's page names only real components and props", () => {
  const dir = path.join(root, "site/src/written/components");
  const pages = fs.readdirSync(dir).filter((file) => file.endsWith(".mdx"));
  let examples = 0;
  for (const page of pages) {
    const text = fs.readFileSync(path.join(dir, page), "utf8");
    for (const [, code = ""] of text.matchAll(/```example[^\n]*\n([\s\S]*?)```/g)) {
      examples++;
      expect(strangers(code), `${page}\n${code}`).toEqual([]);
    }
  }
  expect(examples).toBeGreaterThan(pages.length);
  // And it sees what it is there to see, in each of the four spellings.
  expect(
    strangers(
      '<Dialgo inTitel="Saved" @in-opn-change="follow"><template #inTriger><Button /></template></Dialgo>',
    ),
  ).toEqual(["Dialgo", "inTitel", "inTriger", "in-opn-change"]);
  expect(
    strangers(
      '<Dialog v-model:inOpen="saved" inTitle="Saved" @in-open-change="follow"><template #inTrigger><Button /></template></Dialog>',
    ),
  ).toEqual([]);
});

/**
 * What a block of plain HTML writes that the library does not have: a class
 * the stylesheets do not style, a `data-` attribute or a value of one that
 * they do not read, a command the optional script does not answer, and an id
 * that is pointed at and is not in the block.
 */
function strangeMarkup(html: string): string[] {
  const css = fs
    .readdirSync(cssDir)
    .filter((file) => file.endsWith(".css"))
    .map((file) => fs.readFileSync(path.join(cssDir, file), "utf8"))
    .join("\n");
  const classes = new Set([...css.matchAll(/\.(in-[a-z0-9-]+)/g)].map((m) => m[1]));
  // An attribute the stylesheets read with no value, such as `data-label`, takes any:
  // a misspelt value of one is not seen here. Nor is a value that exists on
  // another component: the values are gathered by attribute, not by class.
  const values = new Map<string, Set<string>>();
  for (const [, attribute = "", value] of css.matchAll(
    /\[(data-[a-z-]+)(?:[~|^$*]?="([^"]*)")?\]/g,
  )) {
    const known = values.get(attribute) ?? new Set<string>();
    if (value !== undefined) known.add(value);
    values.set(attribute, known);
  }
  // An attribute the stylesheets read as a number takes any whole number.
  const counted = new Set(
    [...css.matchAll(/attr\((data-[a-z-]+) type\(<integer>\)/g)].map((m) => m[1]),
  );
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  return [
    ...[...html.matchAll(/\sclass="([^"]*)"/g)]
      .flatMap((m) => (m[1] ?? "").split(/\s+/))
      .filter((name) => name.startsWith("in-") && !classes.has(name)),
    ...[...html.matchAll(/\s(data-[a-z-]+)(?:="([^"]*)")?/g)].flatMap(
      ([, attribute = "", value]) => {
        const known = values.get(attribute);
        if (!known) return [attribute];
        if (value === undefined || known.size === 0 || known.has(value)) return [];
        return counted.has(attribute) && /^\d+$/.test(value) ? [] : [`${attribute}="${value}"`];
      },
    ),
    ...[...html.matchAll(/\scommand="(--[^"]+)"/g)]
      .flatMap((m) => (m[1] ? [m[1]] : []))
      .filter((command) => !(command in commands)),
    ...[
      ...html.matchAll(
        /\s(?:for|form|commandfor|interestfor|aria-labelledby|aria-describedby)="([^"]+)"/g,
      ),
    ]
      .flatMap((m) => (m[1] ?? "").split(" "))
      .filter((id) => !ids.has(id))
      .map((id) => `#${id}`),
  ];
}

// An agent copies the plain HTML in a skill as it stands, so it is held to the stylesheets.
test("the plain HTML in a skill is markup the stylesheets style, and each block points only at itself", () => {
  const dir = path.join(root, "skills");
  let blocks = 0;
  for (const skill of fs.readdirSync(dir)) {
    const text = fs.readFileSync(path.join(dir, skill, "SKILL.md"), "utf8");
    for (const [, html = ""] of text.matchAll(/```html\n([\s\S]*?)```/g)) {
      blocks++;
      expect(strangeMarkup(html), `${skill}\n${html}`).toEqual([]);
    }
  }
  expect(blocks).toBeGreaterThan(5);
  // And it sees what it is there to see.
  expect(
    strangeMarkup(
      '<button class="in-button in-buton" data-variant="big" data-tone="x" commandfor="gone" command="--in-cop">',
    ),
  ).toEqual(["in-buton", 'data-variant="big"', "data-tone", "--in-cop", "#gone"]);
  // A Grid's count is any whole number, and nothing else.
  expect(strangeMarkup('<div class="in-grid" data-cols="8" data-gap="sm">')).toEqual([]);
  expect(strangeMarkup('<div class="in-grid" data-cols="2.5" data-gap="8">')).toEqual([
    'data-cols="2.5"',
    'data-gap="8"',
  ]);
});

// The skill for plain HTML says what each code of the debug stylesheet means.
test("the plain HTML skill explains every code of the debug stylesheet, and no other", () => {
  const codes = (text: string) => [...new Set(text.match(/\bIN\d{3}\b/g))].sort();
  const debug = fs.readFileSync(path.join(cssDir, "debug.css"), "utf8");
  const skill = fs.readFileSync(path.join(root, "skills/inert-ui-html/SKILL.md"), "utf8");
  expect(codes(debug).length).toBeGreaterThan(10);
  expect(codes(skill)).toEqual(codes(debug));
});

// The plain HTML someone copies has to be whole: every component is in a
// snippet, and everything a snippet points at is in that snippet.
test("every component has plain HTML to copy, and each snippet points only at itself", () => {
  const all = snippets();
  const text = all.map((s) => s.html).join("\n");
  for (const d of descriptions) {
    expect(text, `${d.name}: no snippet in snippets/ has class="${d.class}"`).toContain(d.class);
  }
  for (const { name, html } of all) {
    const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    const pointers = [
      ...html.matchAll(
        /\s(?:for|form|commandfor|interestfor|aria-labelledby|aria-describedby)="([^"]+)"/g,
      ),
    ].flatMap((m) => (m[1] ?? "").split(" "));
    expect(
      pointers.filter((id) => !ids.has(id)),
      `${name}: points at an id it does not hold`,
    ).toEqual([]);
    expect(html, `${name}: a <button> without a type`).not.toMatch(
      /<button(?![^>]*\stype=)[^>]*class="in-/,
    );
  }
});
