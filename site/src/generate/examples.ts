// An example written once and shown per framework. In a written file:
//
//   ```example Button, Dialog
//   <Dialog inTrigger={<Button>Delete</Button>}>…</Dialog>
//   --- astro
//   <Dialog><Button slot="trigger">Delete</Button>…</Dialog>
//   --- svelte
//   …
//   --- vue
//   …
//   ```
//
// The names after `example` are what the example imports; the import line is
// written for each framework. Without a `--- astro` and a `--- svelte` part,
// the code is the same in all of them. Solid is as React unless it has its own.
//
// Vue's part is a template. Where none is written, it is the Svelte part, or
// the React one where there is none, as long as that is plain markup: an
// expression in braces is not Vue's, so an example with one needs its Vue
// part written out.

const FRAMEWORKS = ["react", "solid", "astro", "svelte", "vue"] as const;
type Framework = (typeof FRAMEWORKS)[number];

const LABEL: Record<Framework, string> = {
  react: "React",
  solid: "Solid",
  astro: "Astro",
  svelte: "Svelte",
  vue: "Vue",
};

const LANG: Record<Framework, string> = {
  react: "tsx",
  solid: "tsx",
  astro: "astro",
  svelte: "svelte",
  vue: "vue",
};

const indented = (code: string): string =>
  code
    .split("\n")
    .map((line) => (line ? `  ${line}` : line))
    .join("\n");

/** The code with its import line, unless the code brings its own. */
function withImport(framework: Framework, names: string, code: string): string {
  if (!names) return code;
  const line = `import { ${names} } from "inert-ui/${framework}";`;
  if (framework === "astro") return code.startsWith("---") ? code : `---\n${line}\n---\n\n${code}`;
  if (framework === "svelte") {
    return code.startsWith("<script") ? code : `<script>\n  ${line}\n</script>\n\n${code}`;
  }
  if (framework === "vue") {
    return code.startsWith("<script")
      ? code
      : `<script setup>\n${line}\n</script>\n\n<template>\n${indented(code)}\n</template>`;
  }
  return /^(import |"use client")/.test(code) ? code : `${line}\n\n${code}`;
}

function tabs(names: string, body: string, where: string): string {
  const parts = new Map<Framework, string[]>([["react", []]]);
  let current: Framework = "react";
  for (const line of body.replace(/\n$/, "").split("\n")) {
    const mark = /^--- (solid|astro|svelte|vue)$/.exec(line);
    if (mark) {
      current = mark[1] as Framework;
      parts.set(current, []);
    } else {
      parts.get(current)?.push(line);
    }
  }
  const given = (framework: Framework): string | undefined =>
    parts.get(framework)?.join("\n").trim();
  const react = given("react") ?? "";
  const own = [...parts.keys()].some((framework) => framework !== "react" && framework !== "vue");
  if (own && !(parts.has("astro") && parts.has("svelte"))) {
    throw new Error(`${where}: an example with its own Astro or Svelte part needs both`);
  }
  // A template takes markup as it is. Braces are another framework's.
  const vue = given("vue") ?? given("svelte") ?? react;
  if (!parts.has("vue") && vue.includes("{")) {
    throw new Error(`${where}: an example with an expression in braces needs its Vue part`);
  }
  if (/\bclassName=/.test(react) && !(parts.has("solid") && own)) {
    throw new Error(`${where}: an example with className needs its other frameworks written out`);
  }
  const items = FRAMEWORKS.map((framework) => {
    const code = withImport(
      framework,
      names,
      framework === "vue" ? vue : (given(framework) ?? react),
    );
    return `<TabItem label="${LABEL[framework]}">\n\n\`\`\`${LANG[framework]}\n${code}\n\`\`\`\n\n</TabItem>`;
  });
  return `<Tabs syncKey="framework">\n${items.join("\n")}\n</Tabs>`;
}

/** Replaces every ```example block of a written file with tabs, one per framework. */
export function expandExamples(text: string, where: string): string {
  return text.replace(
    /^```example[ \t]*([^\n]*)\n([\s\S]*?)^```[ \t]*$/gm,
    (_, names: string, body: string) => tabs(names.trim(), body, where),
  );
}
