// Which htmx the recipes are written for is said in several places. The one
// the example installs, and its tests run on, is the truth: everything that
// states a version has to state that one.
import fs from "node:fs";
import path from "node:path";
import { expect, test } from "vitest";
import { htmx } from "../../site/src/data/htmx.ts";

const root = path.resolve(import.meta.dirname, "../..");
const read = (file: string): string => fs.readFileSync(path.join(root, file), "utf8");

const installed = (
  JSON.parse(read("examples/htmx/package.json")) as { dependencies: Record<string, string> }
).dependencies["htmx.org"];

test("the example pins one exact version of htmx", () => {
  expect(installed).toMatch(/^\d+\.\d+\.\d+$/);
});

test("the site names the version the example installs", () => {
  expect(htmx.version).toBe(installed);
  const overview = read("site/src/content/docs/docs/recipes/index.mdx");
  expect(overview).toContain(`tested with ${htmx.version}`);
  expect(overview).toContain(`unpkg.com/htmx.org@${htmx.version}/`);
  expect(overview).toContain(`| ${htmx.line} | Written for it`);
});

test("everything that says which htmx it is written for says the same one", () => {
  const files = [
    "examples/htmx/README.md",
    "examples/htmx/src/hx.ts",
    "skills/inert-ui-htmx/SKILL.md",
    "site/src/data/questions.ts",
    "site/src/content/docs/docs/frameworks.mdx",
    "site/src/content/docs/docs/html.mdx",
    "site/src/content/docs/docs/astro.mdx",
  ];
  for (const file of files) {
    const stated = [...read(file).matchAll(/[Ww]ritten (?:for|against) htmx (\d+)/g)].map(
      (match) => match[1],
    );
    expect(stated.length, file).toBeGreaterThan(0);
    for (const major of stated) expect(major, file).toBe(htmx.major);
  }
});

test("every recipe page shows the htmx it is written for, and where it runs live", () => {
  const folder = "site/src/content/docs/docs/recipes";
  const recipes = fs
    .readdirSync(path.join(root, folder))
    .filter((file) => file.endsWith(".mdx") && !["index.mdx", "types.mdx"].includes(file));
  expect(recipes).toHaveLength(12);
  for (const recipe of recipes) {
    expect(read(`${folder}/${recipe}`), recipe).toMatch(
      /<Level [^>]* htmx live="\/(messages)?" \/>/,
    );
  }
});
