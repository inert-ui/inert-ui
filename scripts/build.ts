// Builds dist/, which is what the package ships:
//   inert-ui.css, inert-ui.min.css   the whole library as one stylesheet
//   css/*.css                        every source file as written, for per-component imports
//   react/*.js, *.d.ts               the generated components, compiled
//   solid/*.jsx, *.d.ts              the generated components, types removed, JSX kept
//   astro/*.astro                    the generated components, as source
//   svelte/*.svelte                  the generated components, as source
//   vue/*.js, *.d.ts                 the generated components, compiled
//   types/*.d.ts                     typings for HTML that frameworks do not know yet
//   shadow/*.js, *.d.ts              the stylesheet as an object a shadow root can adopt
//   commands/*.js, *.d.ts            the optional script: commands for what HTML cannot do yet
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "lightningcss";
import { compile, compileAstro, compileSvelte } from "../generator/compile.ts";
import { generate } from "../generator/index.ts";
import { cssDir, distDir, LAYER_STATEMENT, root } from "./paths.ts";

export interface Output {
  file: string;
  bytes: number;
}

// The bundler folds away the layer order statement each file starts with and
// leaves the order to whichever layer block happens to come first. The order is
// the contract, so it is written back at the top.
function bundled(filename: string, minify: boolean): string {
  return new TextDecoder().decode(bundle({ filename, minify }).code);
}

export async function build(): Promise<Output[]> {
  fs.rmSync(distDir, { recursive: true, force: true });
  fs.mkdirSync(path.join(distDir, "css"), { recursive: true });

  const outputs: Output[] = [];
  const write = (file: string, code: Uint8Array | string) => {
    fs.writeFileSync(path.join(distDir, file), code);
    outputs.push({ file, bytes: Buffer.byteLength(code) });
  };

  // No `targets`: nothing is lowered below what the source says. The browser
  // floor is the support rule in docs/platform.md, not a build setting.
  const entry = path.join(cssDir, "index.css");
  write("inert-ui.css", `${LAYER_STATEMENT}\n\n${bundled(entry, false)}`);
  write("inert-ui.min.css", LAYER_STATEMENT.replaceAll(", ", ",") + bundled(entry, true));

  for (const file of fs.readdirSync(cssDir)) {
    if (file.endsWith(".css")) write(`css/${file}`, fs.readFileSync(path.join(cssDir, file)));
  }

  // For web components. A shadow root takes the rules as a stylesheet object,
  // so the two stylesheets are shipped as text inside a module: the components
  // without the variables, and the variables moved from the page to the
  // component's own element. The module that uses them is an ordinary file.
  const components =
    LAYER_STATEMENT.replaceAll(", ", ",") + bundled(path.join(cssDir, "shadow.css"), true);
  const hostTokens = bundled(path.join(cssDir, "tokens.css"), true).replaceAll(":root", ":host");
  fs.mkdirSync(path.join(distDir, "shadow"), { recursive: true });
  write(
    "shadow/styles.js",
    `export const components = ${JSON.stringify(components)};\nexport const hostTokens = ${JSON.stringify(hostTokens)};\n`,
  );
  const runtime = path.join(root, "generator", "runtime");
  write("shadow/index.js", fs.readFileSync(path.join(runtime, "shadow.js")));
  write("shadow/index.d.ts", fs.readFileSync(path.join(runtime, "shadow.d.ts")));

  // The optional script: a handful of commands for what HTML cannot do yet.
  fs.mkdirSync(path.join(distDir, "commands"), { recursive: true });
  write("commands/index.js", fs.readFileSync(path.join(runtime, "commands.js")));
  write("commands/index.d.ts", fs.readFileSync(path.join(runtime, "commands.d.ts")));
  write("commands/auto.js", fs.readFileSync(path.join(runtime, "commands-auto.js")));

  await generate();
  const compiled = new Set([
    ...compile("react"),
    ...compile("solid"),
    ...compileAstro(),
    ...compileSvelte(),
    ...compile("vue"),
  ]);
  for (const file of compiled) {
    outputs.push({ file, bytes: fs.statSync(path.join(distDir, file)).size });
  }
  return outputs;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const outputs = await build();
  for (const { file, bytes } of outputs) {
    if (!file.includes("/")) console.log(`dist/${file}  ${(bytes / 1024).toFixed(1)} KB`);
  }
  const count = (dir: string) => outputs.filter((o) => o.file.startsWith(`${dir}/`)).length;
  console.log(
    ["css", "react", "solid", "astro", "svelte", "vue"]
      .map((dir) => `dist/${dir}/  ${count(dir)} files`)
      .join("   "),
  );
}
