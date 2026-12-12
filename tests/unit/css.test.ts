// Keeps the stylesheets honest: layered, zero specificity, tokens only,
// and safe to load in any order.
import fs from "node:fs";
import path from "node:path";
import { expect, test } from "vitest";
import { descriptions } from "../../components/index.ts";
import {
  cssDir,
  LAYERS,
  LAYER_STATEMENT,
  RECIPE_FILES,
  root,
  themesDir,
} from "../../scripts/paths.ts";
import { optionalTokens } from "../../scripts/tokens.ts";
import {
  checkImports,
  checkLayers,
  checkOwnership,
  checkSpecificity,
  checkTokens,
  parse,
} from "./css-rules.ts";

const files = fs.readdirSync(cssDir).filter((f) => f.endsWith(".css"));
const read = (file: string) => fs.readFileSync(path.join(cssDir, file), "utf8");
// index.css and shadow.css are lists of the other files, not components.
const authored = files.filter((f) => f !== "tokens.css" && f !== "index.css" && f !== "shadow.css");

const tokens = new Set(
  [...read("tokens.css").matchAll(/^\s*(--in-[\w-]+):/gm)].flatMap((m) => (m[1] ? [m[1]] : [])),
);

const optional = new Set(optionalTokens().tokens.map((t) => t.name));

// A file owns the class named after it. Field also owns its parts, and Toast the corner its toasts stack in.
const PARTS: Record<string, string[]> = {
  field: ["in-label", "in-hint", "in-error"],
  toast: ["in-toaster"],
};
const owned = (file: string): string[] => {
  const name = file.replace(/\.css$/, "");
  return [`in-${name}`, ...(PARTS[name] ?? [])];
};

test("there are exactly 40 system tokens", () => {
  expect(tokens.size).toBe(40);
});

test("every file starts with the layer order statement", () => {
  for (const file of files) {
    const first = read(file)
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .trim()
      .split("\n")[0];
    expect(first, file).toBe(LAYER_STATEMENT);
  }
});

for (const file of authored) {
  const ast = parse(read(file));
  test(`${file}: every rule sits in an inert layer`, () => {
    expect(checkLayers(ast, LAYERS)).toEqual([]);
  });
  test(`${file}: every selector has zero specificity`, () => {
    expect(checkSpecificity(ast)).toEqual([]);
  });
  test(`${file}: no literal colours or lengths, and no unknown tokens`, () => {
    // A property the file registers with @property always has a value, so it is known there.
    const registered = [...read(file).matchAll(/@property\s+(--in-[\w-]+)/g)].flatMap((m) =>
      m[1] ? [m[1]] : [],
    );
    expect(checkTokens(ast, new Set([...tokens, ...registered]))).toEqual([]);
  });
  test(`${file}: imports recipes only, and styles only its own classes`, () => {
    expect(checkImports(ast, RECIPE_FILES)).toEqual([]);
    if (!RECIPE_FILES.includes(file) && file !== "base.css") {
      expect(checkOwnership(ast, owned(file))).toEqual([]);
    }
  });
}

test("the checks catch what they are meant to catch", () => {
  const bad = parse(`
    @import "./badge.css";
    .in-x { color: red; }
    @layer inert.elsewhere { :where(.in-x) { opacity: 0; } }
    @layer inert.components {
      .in-x:hover { padding: 4px; }
      :where(.in-x) { color: #fff; margin: 1rem; background: oklch(0.5 0 0); border-radius: var(--in-raduis); gap: var(--brand); }
      :where(.in-x) { inline-size: 0.45em; opacity: 0; translate: 0 -25%; border-radius: var(--in-x-radius, var(--in-radius)); color: transparent; }
      :where(.in-x .in-y) { opacity: 0; }
    }
    @layer inert.context { :where(.in-x .in-y) { opacity: 0; } }
  `);
  expect(checkLayers(bad, LAYERS)).toHaveLength(2);
  expect(checkImports(bad, RECIPE_FILES)).toHaveLength(1);
  expect(checkSpecificity(bad)).toHaveLength(2);
  expect(checkOwnership(bad, ["in-x"])).toHaveLength(1);
  expect(checkTokens(bad, new Set(["--in-radius"]))).toHaveLength(7);
});

test("DESIGN.md lists every token, and nothing else", () => {
  const design = fs.readFileSync(path.join(root, "DESIGN.md"), "utf8");
  const listed = [...design.matchAll(/^\| `(--in-[\w-]+)` \|/gm)].flatMap((m) =>
    m[1] ? [m[1]] : [],
  );
  expect(listed.sort()).toEqual([...tokens].sort());
});

test("a theme is one :root block of known tokens and nothing else", () => {
  for (const file of fs.readdirSync(themesDir).filter((f) => f.endsWith(".css"))) {
    const ast = parse(fs.readFileSync(path.join(themesDir, file), "utf8"));
    expect(
      ast.map((node) => ("prelude" in node ? node.prelude : "not a rule")),
      file,
    ).toEqual([":root"]);
    const rule = ast[0];
    const set =
      rule && "children" in rule
        ? rule.children.flatMap((n) => (n.type === "decl" ? [n.prop] : []))
        : [];
    expect(set.length, file).toBeGreaterThan(10);
    // A theme may also set an optional token, such as `--in-overlay`.
    expect(
      set.filter((name) => !tokens.has(name) && !optional.has(name)),
      file,
    ).toEqual([]);
  }
});

// A theme is read and copied by people, so each token says what it controls.
test("every token in a theme has a comment on the line above it", () => {
  for (const file of fs.readdirSync(themesDir).filter((f) => f.endsWith(".css"))) {
    const lines = fs
      .readFileSync(path.join(themesDir, file), "utf8")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const unexplained = lines.filter(
      (line, i) => line.startsWith("--in-") && !/^\/\*.+\*\/$/.test(lines[i - 1] ?? ""),
    );
    expect(unexplained, file).toEqual([]);
  }
});

test("the debug stylesheet knows the same button variants and sizes as the descriptions", () => {
  const debug = read("debug.css");
  const button = descriptions.find((d) => d.name === "Button");
  const variants = button?.variants?.inVariant?.values ?? [];
  const sizes = button?.variants?.inSize?.values ?? [];
  expect(variants.length + sizes.length).toBeGreaterThan(0);
  const not = (attribute: string, values: readonly string[]) =>
    `:not(${values.map((value) => `[${attribute}="${value}"]`).join(", ")})`;
  expect(debug).toContain(`.in-button[data-variant]${not("data-variant", variants)}`);
  expect(debug).toContain(`[data-size]${not("data-size", sizes)}`);
  expect(debug).not.toContain("@import");
});
