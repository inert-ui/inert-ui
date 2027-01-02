// Checks every description before anything is generated. Each problem is a
// hard failure: a wrong description would be wrong in every framework at once.
import fs from "node:fs";
import path from "node:path";
import { cssDir } from "../scripts/paths.ts";
import { dataAttribute, isVoid, STANDARD_HOSTS, takesLabel, type Description } from "./describe.ts";

/** A stylesheet together with the recipe files it imports. */
function stylesFor(file: string): string {
  const css = fs.readFileSync(path.join(cssDir, file), "utf8");
  const imported = [...css.matchAll(/@import\s+["']\.\/([\w-]+\.css)["']/g)].map((m) =>
    fs.readFileSync(path.join(cssDir, m[1] ?? ""), "utf8"),
  );
  return [css, ...imported].join("\n");
}

export function validate(descriptions: readonly Description[]): string[] {
  const problems: string[] = [];
  const names = new Set<string>();

  for (const d of descriptions) {
    const say = (text: string) => problems.push(`${d.name}: ${text}`);

    if (!/^[A-Z][A-Za-z]+$/.test(d.name)) say("the name is not PascalCase");
    if (names.has(d.name)) say("the name is used twice");
    names.add(d.name);

    if (!fs.existsSync(path.join(cssDir, d.css))) {
      say(`css/${d.css} does not exist`);
      continue;
    }
    const own = stylesFor(d.css);
    if (!own.includes(`.${d.class}`)) say(`css/${d.css} has no rule for .${d.class}`);
    // A component built on another (a Drawer on a Dialog) takes that one's variants too.
    const css = d.builds ? `${own}\n${stylesFor(d.builds.css)}` : own;

    for (const [prop, variant] of Object.entries(d.variants ?? {})) {
      if (!/^in[A-Z]/.test(prop)) say(`variant ${prop} lacks the prefix`);
      for (const value of variant.values) {
        const selector = `[${dataAttribute(prop)}="${value}"]`;
        if (!css.includes(selector))
          say(`${prop}="${value}" has no rule: ${selector} is not in the CSS`);
      }
      // A count other than the listed ones reaches the stylesheet only as a number it reads.
      if (variant.whole && !css.includes(`attr(${dataAttribute(prop)} type(<integer>)`)) {
        say(
          `${prop} takes any whole number, and the CSS never reads ${dataAttribute(prop)} as one`,
        );
      }
    }
    for (const prop of Object.keys(d.callbacks ?? {})) {
      if (!/^onIn[A-Z]/.test(prop)) say(`callback ${prop} lacks the prefix`);
    }
    for (const [prop, wire] of Object.entries(d.wires ?? {})) {
      if (!/^in[A-Z]/.test(prop)) say(`wire ${prop} lacks the prefix`);
      if (!Object.values(wire.attrs).includes("$id")) say(`wire ${prop} never uses "$id"`);
    }
    if (d.opens) {
      if (!/^in[A-Z]/.test(d.opens.prop)) say(`${d.opens.prop} lacks the prefix`);
      // The helper that follows the prop calls showModal() and close(), or showPopover() and hidePopover().
      if (d.element !== "dialog" && d.attrs?.popover === undefined) {
        say(`${d.opens.prop} opens a <dialog> or a popover, and this is neither`);
      }
    }
    for (const [prop, part] of Object.entries(d.parts ?? {})) {
      if (!/^in[A-Z]/.test(prop)) say(`part ${prop} lacks the prefix`);
      if (!css.includes(`.${part.class}`)) say(`part ${prop} has no rule for .${part.class}`);
    }
    if (d.label) {
      if (!/^in[A-Z]/.test(d.label.prop)) say(`label ${d.label.prop} lacks the prefix`);
      if (!takesLabel(d)) {
        say("a label wraps a control: an empty element, a <meter> or a <progress>");
      }
      if (!stylesFor(d.label.css).includes(`.${d.label.class}`)) {
        say(`label has no rule for .${d.label.class} in css/${d.label.css}`);
      }
    }
    for (const [prop, part] of Object.entries(d.head?.parts ?? {})) {
      if (!/^in[A-Z]/.test(prop)) say(`head part ${prop} lacks the prefix`);
      if (part.names && d.parts) say(`head part ${prop} names the component, which parts do too`);
    }
    if (d.head && isVoid(d)) say("an empty element cannot hold a head");
    if (d.head?.body && !css.includes(`.${d.head.body.class}`)) {
      say(`head body has no rule for .${d.head.body.class}`);
    }
    for (const adoption of d.adopts ?? []) {
      if (!descriptions.some((other) => other.name === adoption.component)) {
        say(`adopts ${adoption.component}, which is not a component`);
      }
    }
    for (const standard of d.standards ?? []) {
      const host = URL.canParse(standard.url) ? new URL(standard.url).host : "";
      if (!STANDARD_HOSTS.includes(host)) say(`standard ${standard.url} is not on an allowed site`);
      if (standard.relation === "differs" && !standard.why) {
        say(`standard ${standard.url} differs and does not say why`);
      }
      if (standard.relation !== "differs" && standard.why) {
        say(`standard ${standard.url} gives a reason but does not differ`);
      }
    }
    if (d.standards?.length && d.standards[0]?.relation !== "spec") {
      say("the first standard is the spec of what it prints");
    }
    // One way of handling children per component, until one needs two.
    const reads = [d.inner?.length, d.parts, d.adopts?.length || d.namedBy].filter(Boolean);
    if (reads.length > 1) say("inner markup, parts and adoption cannot be combined");
  }
  return problems;
}
