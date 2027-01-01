// Turns the generated components into what the package ships. Each file still
// imports its own stylesheet, which is what makes one import enough.
//
//   dist/react/   plain JavaScript and type declarations, no "use client" anywhere
//   dist/solid/   JSX and type declarations: the app's Solid compiler does the rest
//   dist/astro/   the .astro files as written: Astro compiles them in the app
//   dist/vue/     plain JavaScript and type declarations: render functions, nothing to compile
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import { distDir, root } from "../scripts/paths.ts";
import { generatedDir } from "./index.ts";

interface Compiled {
  /** How the JSX leaves the compiler. A target with none has no JSX to compile. */
  jsx: ts.JsxEmit;
  jsxImportSource?: string;
  /** The typings in types/ that this target loads, for HTML its framework does not know yet. */
  typings: string;
  /** How a compiled file names the folder of stylesheets. */
  css: string;
  /** How a compiled component names the file that holds its effects, if not by its path. */
  opener?: string;
  /** Whether the entry names no-css.js outright, for a tool that copies only what a server imports. */
  traced?: boolean;
}

/**
 * What a stylesheet import resolves to in plain Node: nothing. The file is
 * generator/runtime/no-css.js, which says why.
 */
export const NO_CSS_FILE = "no-css.js";

const COMPILED = {
  // Plain JavaScript: the same output runs on the server and in the browser.
  // It is the one target Node may load by itself, so its stylesheets are
  // imported through "#css/", which package.json resolves per environment.
  // The effects behind `inOpen` are reached through "#opener" for the same
  // reason: a Server Component must get a file without them.
  react: { jsx: ts.JsxEmit.ReactJSX, typings: "react.d.ts", css: "#css/", opener: "#opener" },
  // The JSX is kept. Solid compiles it differently for the server, for the
  // browser and for hydration, so the app's own build has to do it. The
  // package's `solid` export condition is what tells that build to.
  solid: {
    jsx: ts.JsxEmit.Preserve,
    jsxImportSource: "@solidjs/web",
    typings: "solid.d.ts",
    css: "../css/",
  },
  // Render functions in TypeScript, so plain JavaScript comes out, as React's
  // does, and Node may load it by itself: the stylesheets go through "#css/".
  // There is no JSX in it. The effect behind `inOpen` is in a component that
  // is rendered only with the prop, and it does nothing on a server.
  // Nuxt's server is built by a tool that copies only the files it sees
  // imported, so the entry names the file Node resolves a stylesheet to.
  vue: { jsx: ts.JsxEmit.None, typings: "vue.d.ts", css: "#css/", traced: true },
} satisfies Record<string, Compiled>;

/** Compiles one target's generated TypeScript into JavaScript and type declarations. */
export function compile(target: keyof typeof COMPILED): string[] {
  const { jsx, typings, css, opener, traced, ...options }: Compiled = COMPILED[target];
  const from = path.join(generatedDir, target);
  const out = path.join(distDir, target);
  fs.rmSync(out, { recursive: true, force: true });

  const files = fs
    .readdirSync(from)
    .filter((f) => /\.tsx?$/.test(f))
    .map((f) => path.join(from, f));
  const ambient = ["css.d.ts", typings].map((f) => path.join(root, "types", f));
  const extension = jsx === ts.JsxEmit.Preserve ? "jsx" : "js";

  const program = ts.createProgram([...files, ...ambient], {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx,
    ...options,
    lib: ["lib.es2023.d.ts", "lib.dom.d.ts", "lib.dom.iterable.d.ts"],
    strict: true,
    exactOptionalPropertyTypes: true,
    declaration: true,
    rootDir: from,
    outDir: out,
    allowImportingTsExtensions: true,
    rewriteRelativeImportExtensions: true,
    skipLibCheck: true,
    types: [],
  });

  const written: string[] = [];
  program.emit(undefined, (fileName, text) => {
    // generated/react/X.tsx sits two folders above css/. In dist/ the folder is
    // named the way this target needs.
    let output = text.replaceAll('"../../css/', `"${css}`);
    if (opener) output = output.replaceAll('from "./Opener.js"', `from "${opener}"`);
    // Declarations are rewritten by hand: the compiler leaves .ts and .tsx in type-only paths.
    if (fileName.endsWith(".d.ts")) {
      output = output
        .replace(/(from "\.\/[\w-]+)\.tsx"/g, `$1.${extension}"`)
        .replace(/(from "\.\/[\w-]+)\.ts"/g, '$1.js"')
        // A stylesheet import means nothing to a type checker, and some reject it.
        .replace(/^import "[^"]+\.css";\n/gm, "");
    }
    if (path.basename(fileName) === "index.d.ts") {
      output = `/// <reference path="../types/${typings}" />\n${output}`;
    }
    // A tool that copies only the files a server imports, as Nitro does for
    // Nuxt, reads "#css/*" as a bundler does and never sees the file Node
    // itself resolves it to. This line is how it finds that file. A bundler
    // drops the line: the package says the file has no side effects.
    if (traced && path.basename(fileName) === "index.js") {
      output += `import "../${NO_CSS_FILE}";\n`;
    }
    fs.mkdirSync(path.dirname(fileName), { recursive: true });
    fs.writeFileSync(fileName, output);
    written.push(path.relative(distDir, fileName));
  });

  fs.copyFileSync(
    path.join(root, "generator", "runtime", NO_CSS_FILE),
    path.join(distDir, NO_CSS_FILE),
  );
  written.push(NO_CSS_FILE);

  // The typings for HTML that the framework does not know yet travel with the package.
  fs.mkdirSync(path.join(distDir, "types"), { recursive: true });
  for (const file of ambient) {
    const name = path.basename(file);
    fs.copyFileSync(file, path.join(distDir, "types", name));
    written.push(`types/${name}`);
  }
  return written.sort();
}

/**
 * Astro and Svelte compile a component in the consumer's project, so their
 * components ship as they were generated. Only the paths change. The helpers
 * written in TypeScript are compiled so that no tool has to strip types from a
 * file inside node_modules.
 */
function compileSources(
  target: "astro" | "svelte",
  extension: string,
  helpers: readonly string[],
): string[] {
  const from = path.join(generatedDir, target);
  const out = path.join(distDir, target);
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });

  const written: string[] = [];
  const write = (file: string, text: string) => {
    fs.writeFileSync(path.join(out, file), text);
    written.push(`${target}/${file}`);
  };

  for (const file of fs.readdirSync(from).filter((f) => f.endsWith(extension))) {
    let source = fs
      .readFileSync(path.join(from, file), "utf8")
      .replaceAll('"../../css/', '"../css/');
    for (const helper of helpers) {
      source = source.replaceAll(`"./${helper}"`, `"./${helper.replace(/\.ts$/, ".js")}"`);
    }
    write(file, source);
  }

  // The index only re-exports components, so the same text is its JavaScript
  // and its declarations.
  const index = fs.readFileSync(path.join(from, "index.ts"), "utf8");
  write("index.js", index);
  write("index.d.ts", index);

  const program = ts.createProgram(
    helpers.map((helper) => path.join(from, helper)),
    {
      target: ts.ScriptTarget.ES2023,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      // The DOM is for what follows `inOpen`, which runs in the browser only.
      lib: ["lib.es2023.d.ts", "lib.dom.d.ts"],
      strict: true,
      declaration: true,
      rootDir: from,
      outDir: out,
      // A helper may import another: "./open.ts" leaves as "./open.js".
      allowImportingTsExtensions: true,
      rewriteRelativeImportExtensions: true,
      skipLibCheck: true,
      types: [],
    },
  );
  program.emit(undefined, (fileName, text) => {
    write(path.basename(fileName), text);
  });
  return written.sort();
}

export const compileAstro = (): string[] =>
  compileSources("astro", ".astro", ["markup.ts", "month.ts", "open.ts", "open-on-load.ts"]);
export const compileSvelte = (): string[] =>
  compileSources("svelte", ".svelte", ["context.ts", "month.ts", "open.ts"]);
