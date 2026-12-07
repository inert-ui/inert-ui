// A small CSS reader, enough for our own files: nested blocks, declarations,
// comments. Not a general parser. The checks below are the authoring rules in
// docs/spec/css.md, made executable.

export type Node =
  | { type: "decl"; prop: string; value: string }
  | { type: "statement"; text: string }
  | { type: "rule" | "at"; prelude: string; children: Node[] };

export function parse(source: string): Node[] {
  const css = source.replace(/\/\*[\s\S]*?\*\//g, "");
  let i = 0;

  const decl = (text: string): Node => {
    const at = text.indexOf(":");
    return {
      type: "decl",
      prop: text.slice(0, at).trim(),
      value: text.slice(at + 1).trim(),
    };
  };

  const block = (): Node[] => {
    const nodes: Node[] = [];
    let buf = "";
    while (i < css.length) {
      const c = css.charAt(i++);
      if (c === "{") {
        const prelude = buf.trim();
        buf = "";
        nodes.push({
          type: prelude.startsWith("@") ? "at" : "rule",
          prelude,
          children: block(),
        });
      } else if (c === "}") {
        if (buf.trim()) nodes.push(decl(buf));
        return nodes;
      } else if (c === ";") {
        const text = buf.trim();
        if (text) nodes.push(text.startsWith("@") ? { type: "statement", text } : decl(buf));
        buf = "";
      } else {
        buf += c;
      }
    }
    return nodes;
  };

  return block();
}

type Visit = (node: Node, ancestors: Node[]) => void;

function walk(nodes: Node[], visit: Visit, ancestors: Node[] = []): void {
  for (const node of nodes) {
    visit(node, ancestors);
    if ("children" in node) walk(node.children, visit, [...ancestors, node]);
  }
}

/** The inert layer a node sits in, if any: "components" for `@layer inert.components`. */
function layerOf(ancestors: Node[]): string | undefined {
  for (const a of ancestors) {
    const m = "prelude" in a ? a.prelude.match(/^@layer inert\.([a-z]+)$/) : null;
    if (m) return m[1];
  }
  return undefined;
}

/** Top level may hold only the layer statement, imports and inert layer blocks. */
export function checkLayers(ast: Node[], layers: readonly string[]): string[] {
  const problems: string[] = [];
  for (const node of ast) {
    if (node.type === "statement" && /^@(layer|import)\b/.test(node.text)) continue;
    if (node.type === "at") {
      const m = node.prelude.match(/^@layer inert\.([a-z]+)$/);
      if (m?.[1] && layers.includes(m[1])) continue;
    }
    const what = "prelude" in node ? node.prelude : "text" in node ? node.text : node.prop;
    problems.push(`outside a known layer: ${what}`);
  }
  return problems;
}

/** A component stylesheet may import recipe files only, never another component. */
export function checkImports(ast: Node[], allowed: readonly string[]): string[] {
  const problems: string[] = [];
  for (const node of ast) {
    if (node.type !== "statement" || !node.text.startsWith("@import")) continue;
    const file = node.text.match(/^@import\s+["']\.\/([\w-]+\.css)["']$/)?.[1];
    if (!file || !allowed.includes(file)) problems.push(`may not import: ${node.text}`);
  }
  return problems;
}

/**
 * In the components layer a file styles only the classes it owns: the ones
 * listed, and their parts (`in-dialog` owns `in-dialog-body`). A rule that
 * reaches into another component belongs in the context layer, where it holds
 * whatever order the two files are loaded in.
 */
export function checkOwnership(ast: Node[], owned: readonly string[]): string[] {
  const problems: string[] = [];
  walk(ast, (node, ancestors) => {
    if (node.type !== "rule" || layerOf(ancestors) !== "components") return;
    for (const [, name] of node.prelude.matchAll(/\.(in-[\w-]+)/g)) {
      if (!name || owned.some((o) => name === o || name.startsWith(`${o}-`))) continue;
      problems.push(`.${name} is not this file's to style: ${node.prelude}`);
    }
  });
  return problems;
}

/** Split a selector list on top-level commas. */
function splitSelectors(prelude: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let buf = "";
  for (const c of prelude) {
    if (c === "(") depth++;
    if (c === ")") depth--;
    if (c === "," && depth === 0) {
      out.push(buf.trim());
      buf = "";
    } else {
      buf += c;
    }
  }
  out.push(buf.trim());
  return out;
}

// A selector must be `:where(…)`, optionally followed by a pseudo-element and
// pseudo-classes that apply to that pseudo-element. Nothing else.
const ZERO =
  /^:where\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)(?:::[\w-]+(?:\([^()]*\))?(?::[\w-]+)*)?$/;

const KEYFRAME_STEP = /^(from|to|\d+(\.\d+)?%)$/;

export function checkSpecificity(ast: Node[]): string[] {
  const problems: string[] = [];
  walk(ast, (node) => {
    if (node.type !== "rule") return;
    for (const selector of splitSelectors(node.prelude)) {
      // A step of a @keyframes rule is not a selector and has no specificity.
      if (KEYFRAME_STEP.test(selector)) continue;
      if (!ZERO.test(selector)) problems.push(`not zero specificity: ${selector}`);
    }
  });
  return problems;
}

const COLOUR_FN = /(?<![\w-])(rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color)\(/i;
const HEX = /#[0-9a-f]{3,8}\b/i;
const NAMED =
  /(?<![\w-])(white|black|red|green|blue|gray|grey|silver|yellow|orange|purple|pink|navy|teal)(?![\w-])/i;
// Absolute and root-relative units are literals. Units relative to the text
// (em, lh, ch, ex), percentages, fr, viewport units, time and angle are not.
const LENGTH = /(?<![\w.-])\d*\.?\d+(px|rem|pt|pc|cm|mm|in|q)\b/i;

export function checkTokens(ast: Node[], tokens: ReadonlySet<string>): string[] {
  const problems: string[] = [];
  walk(ast, (node) => {
    if (node.type !== "decl" || node.prop.startsWith("--")) return;
    const value = node.value.replace(/"[^"]*"|'[^']*'/g, '""');
    const where = `${node.prop}: ${node.value}`;
    if (HEX.test(value) || COLOUR_FN.test(value) || NAMED.test(value)) {
      problems.push(`literal colour in ${where}`);
    }
    if (LENGTH.test(value)) problems.push(`literal length in ${where}`);
    for (const [, name, hasFallback] of value.matchAll(/var\(\s*(--[\w-]+)\s*(,)?/g)) {
      if (!name) continue;
      if (!name.startsWith("--in-")) problems.push(`variable without the prefix in ${where}`);
      else if (!tokens.has(name) && !hasFallback)
        problems.push(`unknown token ${name} in ${where}`);
    }
  });
  return problems;
}
