// The built bundle: complete, self-contained, and still layered.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { descriptions } from "../../components/index.ts";
import { build } from "../../scripts/build.ts";
import { cssDir, distDir, LAYERS, root } from "../../scripts/paths.ts";
import { normalise } from "./html.ts";

const outputs = await build();
const read = (file: string) => fs.readFileSync(path.join(distDir, file), "utf8");
const tokens = [
  ...fs.readFileSync(path.join(cssDir, "tokens.css"), "utf8").matchAll(/^\s*(--in-[\w-]+):/gm),
].flatMap((m) => (m[1] ? [m[1]] : []));
const classes = ["button", "input", "select", "field", "label", "badge", "dialog"].map(
  (name) => `in-${name}`,
);

for (const file of ["inert-ui.css", "inert-ui.min.css"]) {
  test(`${file} is self-contained and declares the layer order first`, () => {
    const css = read(file);
    expect(css).not.toContain("@import");
    const order = new RegExp(`^@layer ${LAYERS.map((l) => `inert\\.${l}`).join(",\\s*")};`);
    expect(css.trimStart()).toMatch(order);
  });

  test(`${file} keeps every token, every component and the newest selectors`, () => {
    const css = read(file);
    for (const token of tokens) expect(css, token).toContain(`${token}:`);
    for (const name of classes) expect(css, name).toContain(`.${name}`);
    // Syntax a bundler is most likely to drop or rewrite.
    for (const text of [
      "::picker(select)",
      "::picker-icon",
      "::checkmark",
      "selectedcontent",
      "light-dark(",
      "@starting-style",
      ":user-invalid",
      "base-select",
    ]) {
      expect(css, text).toContain(text);
    }
  });
}

test("the minified bundle is smaller, and every source file is shipped as written", () => {
  const size = (file: string) => outputs.find((o) => o.file === file)?.bytes ?? 0;
  expect(size("inert-ui.css")).toBeGreaterThan(size("inert-ui.min.css"));
  expect(size("inert-ui.min.css")).toBeGreaterThan(0);
  for (const file of fs.readdirSync(cssDir).filter((f) => f.endsWith(".css"))) {
    expect(read(`css/${file}`)).toBe(fs.readFileSync(path.join(cssDir, file), "utf8"));
  }
});

// macOS and Windows do not tell `month.js` from `Month.js`: one would overwrite the other.
test("no two shipped files differ only in case", () => {
  const files = outputs.map((o) => o.file.toLowerCase());
  expect(files.filter((file, i) => files.indexOf(file) !== i)).toEqual([]);
});

// ---- The package: what `npm i inert-ui` would put on someone's disk.

const manifest = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")) as {
  exports: Record<string, string | Record<string, string>>;
  imports: Record<string, Record<string, string>>;
};
const reactDir = path.join(distDir, "react");
const reactFiles = fs.readdirSync(reactDir);

test("every export in package.json points at something that was built", () => {
  const targets = Object.values(manifest.exports).flatMap((target) =>
    typeof target === "string" ? [target] : Object.values(target),
  );
  for (const target of targets) {
    const file = path.join(root, target.replace(/\*$/, ""));
    expect(fs.existsSync(file), target).toBe(true);
  }
});

for (const target of ["react", "solid", "astro", "svelte", "vue"]) {
  test(`every import inside dist/${target} resolves, stylesheets included`, () => {
    const dir = path.join(distDir, target);
    const files = fs.readdirSync(dir);
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const source = fs.readFileSync(path.join(dir, file), "utf8");
      for (const [, specifier = ""] of source.matchAll(
        /(?:from|import|path=)\s*"((?:\.{1,2}\/|#css\/)[^"]+)"/g,
      )) {
        // "#css/x.css" is resolved by package.json, to dist/css/x.css for a bundler.
        const resolved = specifier.startsWith("#css/")
          ? path.join(distDir, "css", specifier.slice(5))
          : path.resolve(dir, specifier);
        expect(fs.existsSync(resolved), `${file}: ${specifier}`).toBe(true);
      }
      // No source extension may survive, apart from the reference to a .d.ts.
      expect(source, file).not.toMatch(/\.tsx"|(?<!\.d)\.ts"/);
    }
  });
}

test("one import is enough: every component brings the tokens and the base rules", () => {
  // Found by the first app that imported one component and nothing else: it
  // arrived with its own rules and none of the variables they read.
  for (const [target, extension, css] of [
    ["react", ".js", "#css/"],
    ["solid", ".jsx", "../css/"],
    ["astro", ".astro", "../css/"],
    ["svelte", ".svelte", "../css/"],
    ["vue", ".js", "#css/"],
  ] as const) {
    const dir = path.join(distDir, target);
    // A composed component imports components, and gets the styles through them.
    const composed = descriptions.filter((d) => d.composed).map((d) => d.name + extension);
    const components = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith(extension) && /^[A-Z]/.test(f) && !f.endsWith(".d.ts"))
      // A helper, such as Svelte's Trigger, is not a component.
      .filter((f) => descriptions.some((d) => d.name + extension === f))
      .filter((f) => !composed.includes(f));
    expect(components.length).toBeGreaterThan(20);
    for (const file of components) {
      const source = fs.readFileSync(path.join(dir, file), "utf8");
      expect(source, `${target}/${file}`).toContain(`import "${css}tokens.css"`);
      expect(source, `${target}/${file}`).toContain(`import "${css}base.css"`);
    }
  }
});

test("a Solid component ships with its JSX, for the app's own compiler", () => {
  const button = read("solid/Button.jsx");
  expect(button).toContain('import "../css/button.css"');
  expect(button).toContain("<button");
  // No type survives, and nothing was compiled for one side only.
  expect(button).not.toMatch(/ButtonProps|_\$template|ssrElement/);
  expect(read("solid/index.d.ts")).toContain('reference path="../types/solid.d.ts"');
  expect(JSON.stringify(manifest.exports["./solid"])).toContain('"solid":"./dist/solid/index.js"');
});

test("an Astro component ships as source and still imports its own stylesheet", () => {
  const button = read("astro/Button.astro");
  expect(button).toContain('import "../css/button.css"');
  expect(read("astro/Dialog.astro")).toContain('from "./markup.js"');
  expect(read("astro/index.js")).toBe(read("astro/index.d.ts"));
});

test("a Svelte component ships as source, with its helper compiled", () => {
  const button = read("svelte/Button.svelte");
  expect(button).toContain('import "../css/button.css"');
  expect(button).toContain('from "./context.js"');
  expect(read("svelte/context.js")).not.toMatch(/: Offered|interface /);
  expect(read("svelte/index.js")).toBe(read("svelte/index.d.ts"));
  expect(JSON.stringify(manifest.exports["./svelte"])).toContain(
    '"svelte":"./dist/svelte/index.js"',
  );
});

test("a Vue component ships compiled, as render functions, with nothing left to compile", () => {
  const button = read("vue/Button.js");
  expect(button).toContain('import "#css/button.css"');
  expect(button).toContain('h("button"');
  // No type survives, and no template: nothing in a consumer's project has to compile it.
  expect(button).not.toMatch(/ButtonProps|interface |<template/);
  expect(read("vue/Button.d.ts")).not.toContain(".css");
  expect(read("vue/index.d.ts")).toContain('reference path="../types/vue.d.ts"');
  // The slots are named in the types, so a template's checker knows them.
  expect(read("vue/Dialog.d.ts")).toContain("SlotsType<DialogSlots>");
  expect(manifest.exports["./vue"]).toEqual({
    types: "./dist/vue/index.d.ts",
    default: "./dist/vue/index.js",
  });
});

test("Node can load the Vue components by itself, and they render what the fixture holds", () => {
  // As for React: "#css/*" is an empty module for Node alone.
  const html = execFileSync("node", ["tests/unit/load-vue-in-node.mjs"], {
    cwd: root,
    encoding: "utf8",
  });
  expect(normalise(html)).toBe(
    normalise(`
      <button type="button" commandfor="d" command="show-modal" class="in-button">Open</button>
      <dialog id="d" aria-labelledby="d-title" class="in-dialog" closedby="any">
        <h2 id="d-title">Title</h2>
        <form method="dialog"><button type="submit" class="in-button">Close</button></form>
      </dialog>`),
  );
});

test("each compiled component still imports its own stylesheet, and none is a client component", () => {
  expect(fs.readFileSync(path.join(reactDir, "Button.js"), "utf8")).toContain(
    'import "#css/button.css"',
  );
  expect(fs.readFileSync(path.join(reactDir, "Button.d.ts"), "utf8")).not.toContain(".css");
  // The directive, on a line of its own. The words alone are in the message
  // that tells a Server Component why it cannot pass `inOpen`.
  for (const file of reactFiles) {
    expect(fs.readFileSync(path.join(reactDir, file), "utf8"), file).not.toMatch(
      /^\s*["']use client["'];?\s*$/m,
    );
  }
});

test("the effect behind inOpen is in one file per framework, and nowhere else", () => {
  const effect =
    /\b(?:useEffect|useLayoutEffect|createEffect)\b|\$effect\b|\b(?:watch|watchEffect|onMounted)\(/;
  const holders: Record<string, string[]> = {
    react: ["Opener.js"],
    solid: ["follow.js"],
    // Svelte's effect is a rune, which only a component can hold: the ones with `inOpen`.
    svelte: ["Dialog.svelte", "Drawer.svelte", "Menu.svelte", "Popover.svelte"],
    astro: [],
    vue: ["vue-opener.js"],
  };
  for (const [target, allowed] of Object.entries(holders)) {
    const dir = path.join(distDir, target);
    const found = fs
      .readdirSync(dir)
      .filter((file) => !file.endsWith(".d.ts"))
      .filter((file) => effect.test(fs.readFileSync(path.join(dir, file), "utf8")));
    expect(found.sort(), target).toEqual(allowed);
  }
  // Astro has no effect to run: it marks the dialog, and one script opens what is marked.
  expect(read("astro/Dialog.astro")).toContain('from "./open-on-load.js"');
  // The package says its JavaScript has no side effects, so the script must
  // call the helper by name. A bare import of it would be dropped.
  expect(read("astro/Dialog.astro")).toContain("openOnLoad();");
});

test('a Server Component gets no effect: "#opener" gives it a file that says why instead', () => {
  // The React components reach their effects by this name and no other.
  for (const file of ["Dialog.js", "Drawer.js", "Popover.js", "Menu.js"]) {
    expect(read(`react/${file}`), file).toContain('from "#opener"');
    expect(read(`react/${file}`), file).not.toContain("./Opener");
  }
  expect(manifest.imports["#opener"]).toEqual({
    "react-server": "./dist/react/Opener.server.js",
    default: "./dist/react/Opener.js",
  });
  const resolve = (...flags: string[]) =>
    execFileSync("node", [...flags, "tests/unit/opener-by-condition.mjs"], {
      cwd: root,
      encoding: "utf8",
    });
  // A browser bundle, and a server that is not rendering Server Components.
  expect(resolve()).toBe("Opener.js\n");
  // A Server Component: nothing to send to the browser, and a plain reason.
  const server = resolve("--conditions=react-server");
  expect(server).toContain("Opener.server.js\n");
  expect(server).toContain("`inOpen` needs the browser");
  expect(server).toContain('"use client"');
  expect(read("react/Opener.server.js")).not.toMatch(/useEffect|^import /m);
});

test("the compiled components render the same HTML as the generated source", async () => {
  type Library = typeof import("../../generated/react/index.ts");
  const built = (await import(pathToFileURL(path.join(reactDir, "index.js")).href)) as Library;
  // Loosely typed on purpose: this checks what the build prints, not its types.
  const h = createElement as (
    type: unknown,
    props?: unknown,
    ...children: unknown[]
  ) => ReactElement;
  const html = renderToStaticMarkup(
    h(
      built.Dialog,
      { id: "d", inTrigger: h(built.Button, null, "Open") },
      h("h2", null, "Title"),
      h("form", { method: "dialog" }, h(built.Button, null, "Close")),
    ),
  );
  expect(normalise(html)).toBe(
    normalise(`
      <button type="button" commandfor="d" command="show-modal" class="in-button">Open</button>
      <dialog id="d" aria-labelledby="d-title" class="in-dialog" closedby="any">
        <h2 id="d-title">Title</h2>
        <form method="dialog"><button type="submit" class="in-button">Close</button></form>
      </dialog>`),
  );
});

test("Node can load the React components by itself, with no bundler in between", () => {
  // What a server-rendered app does when it leaves its dependencies outside
  // the bundle. Node cannot import a stylesheet, so package.json sends "#css/*"
  // to an empty module for Node alone. Without that, this import throws.
  // The script is an ordinary file, run from the root so that "inert-ui"
  // resolves to this package.
  const html = execFileSync("node", ["tests/unit/load-in-node.mjs"], {
    cwd: root,
    encoding: "utf8",
  });
  expect(html).toContain('command="show-modal"');
  expect(html).toContain('class="in-dialog"');
  // A bundler takes the other branch and gets the stylesheet.
  expect(manifest.imports["#css/*"]).toEqual({
    "node-addons": "./dist/no-css.js",
    default: "./dist/css/*",
  });
});

test("a tool that copies only what a server imports finds the file Node resolves a stylesheet to", () => {
  // Nitro, which builds a Nuxt server, traces imports as a bundler reads
  // them, so "#css/*" led it to the stylesheets and never to no-css.js. Node
  // then asked for that file and the server answered every page with an
  // error. The entry names the file outright, which a tracer follows.
  expect(read("vue/index.js")).toContain('import "../no-css.js";');
  // It is dropped from a bundle: only stylesheets and the commands have side effects.
  const { sideEffects } = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")) as {
    sideEffects: string[];
  };
  expect(sideEffects.some((pattern) => pattern.includes("no-css"))).toBe(false);
});

test("the packed tarball holds the build and leaves the repository out", () => {
  const out = execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], {
    cwd: root,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  });
  const packed =
    (JSON.parse(out) as { files: { path: string }[] }[])[0]?.files.map((f) => f.path) ?? [];
  for (const file of [
    "dist/inert-ui.css",
    "dist/inert-ui.min.css",
    "dist/css/button.css",
    // The plain HTML skill links these two by their path in the package.
    "dist/css/icon.css",
    "dist/css/debug.css",
    "dist/react/index.js",
    "dist/react/index.d.ts",
    "dist/no-css.js",
    "dist/shadow/index.js",
    "dist/shadow/index.d.ts",
    "dist/shadow/styles.js",
    "dist/commands/index.js",
    "dist/commands/index.d.ts",
    "dist/commands/auto.js",
    "dist/solid/index.js",
    "dist/solid/Button.jsx",
    "dist/types/solid.d.ts",
    "dist/astro/index.js",
    "dist/astro/Button.astro",
    "dist/svelte/index.js",
    "dist/svelte/Button.svelte",
    "dist/svelte/context.js",
    "dist/react/Opener.js",
    "dist/solid/follow.js",
    "dist/astro/open-on-load.js",
    "dist/svelte/open.js",
    "dist/vue/index.js",
    "dist/vue/index.d.ts",
    "dist/vue/Button.js",
    "dist/vue/vnodes.js",
    "dist/vue/vue-opener.js",
    "dist/types/vue.d.ts",
    "dist/types/react.d.ts",
    "themes/ledger.css",
    "DESIGN.md",
    "CHEATSHEET.md",
    "skills/inert-ui/SKILL.md",
    "skills/inert-ui-html/SKILL.md",
    "README.md",
    "LICENSE",
    "package.json",
  ]) {
    expect(packed, file).toContain(file);
  }
  const strays = packed.filter((file) =>
    /^(tests|docs|html|scripts|generated|components|generator|site|examples|\.agents|\.claude|\.github)\//.test(
      file,
    ),
  );
  expect(strays).toEqual([]);
});

// For web components: the stylesheet a shadow root adopts.
test("the shadow stylesheet is the whole library without the variables, which go to :host", async () => {
  const index = fs.readFileSync(path.join(root, "css", "index.css"), "utf8");
  const shadow = fs.readFileSync(path.join(root, "css", "shadow.css"), "utf8");
  const imports = (text: string) =>
    [...text.matchAll(/@import "\.\/([\w-]+\.css)";/g)].map((m) => m[1]);
  expect(imports(shadow)).toEqual(imports(index).filter((file) => file !== "tokens.css"));

  const styles = (await import(path.join(root, "dist", "shadow", "styles.js"))) as {
    components: string;
    hostTokens: string;
  };
  expect(styles.components).toContain(".in-button");
  expect(styles.components, "no variable is set inside a shadow root").not.toContain(
    "--in-accent:",
  );
  expect(styles.hostTokens).toContain(":host{--in-bg:");
  expect(styles.hostTokens).not.toContain(":root");
  // A stylesheet object takes no @import.
  expect(styles.components + styles.hostTokens).not.toContain("@import");
});
