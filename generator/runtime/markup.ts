// Part of inert-ui. The generator copies this file next to the components
// that import it. Edit it here: it is checked and linted here too.
//
// Used by every target that wires rendered markup: Astro, where a slot arrives
// as text, and Solid on the server, where an element is text too. One file, so
// the two cannot drift apart.
//
// Wiring on the server, where what a component holds has already been
// rendered to markup, as text. A component that wires what it holds reads
// that text and writes the attributes into it. Nothing here keeps state. It
// is text in, text out.

/** A tag found in a piece of markup. */
export interface Tag {
  /** In lower case. */
  name: string;
  closing: boolean;
  /** Where the tag starts and ends in the markup. */
  start: number;
  end: number;
  /** Names in lower case. Values as written, without their quotes. */
  attrs: Map<string, string>;
}

const TAG = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][^\s/>]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
const ATTRIBUTE = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
/** Elements whose content is text, whatever it looks like. */
const TEXT_ONLY = new Set(["script", "style", "textarea", "title"]);

const decode = (value: string): string =>
  value
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&#x27;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");

const encode = (value: string): string =>
  value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

/** Every tag in the markup, in order. Comments are skipped, and so is what a script or a style holds. */
export function* tags(html: string): Generator<Tag> {
  const pattern = new RegExp(TAG.source, "g");
  for (let match = pattern.exec(html); match; match = pattern.exec(html)) {
    const [text, slash, rawName, rawAttrs = ""] = match;
    if (rawName === undefined) continue;
    const name = rawName.toLowerCase();
    const closing = slash === "/";
    const attrs = new Map<string, string>();
    if (!closing) {
      for (const [, attribute = "", double, single, bare] of rawAttrs.matchAll(ATTRIBUTE)) {
        attrs.set(attribute.toLowerCase(), double ?? single ?? bare ?? "");
      }
      if (TEXT_ONLY.has(name)) {
        const close = html.toLowerCase().indexOf(`</${name}`, pattern.lastIndex);
        if (close !== -1) pattern.lastIndex = close;
      }
    }
    yield { name, closing, start: match.index, end: match.index + text.length, attrs };
  }
}

/** Attributes as they are written in a tag. Values are already encoded. */
const print = (attrs: Map<string, string>): string =>
  [...attrs]
    .map(([name, value]) =>
      value === "" ? ` ${name}` : ` ${name}="${value.replaceAll('"', "&quot;")}"`,
    )
    .join("");

interface Edit {
  tag: Tag;
  /** Attributes to write. One that is undefined is taken off. */
  set: Record<string, string | undefined>;
}

/** Writes attributes into tags. An attribute already there is replaced. */
function rewrite(html: string, edits: readonly Edit[]): string {
  let out = html;
  for (const { tag, set } of edits.toReversed()) {
    const attrs = new Map(tag.attrs);
    for (const [name, value] of Object.entries(set)) {
      if (value === undefined) attrs.delete(name);
      else attrs.set(name, encode(value));
    }
    out = `${out.slice(0, tag.start)}<${tag.name}${print(attrs)}>${out.slice(tag.end)}`;
  }
  return out;
}

const counters = new WeakMap<object, number>();
const shared = {};

/**
 * An id nobody had to write. Counted per request, so two components on one
 * page never share one and a page that is built twice gets the same ids.
 */
export function nextId(request: object | undefined): string {
  const key = request ?? shared;
  const count = (counters.get(key) ?? 0) + 1;
  counters.set(key, count);
  return `in-${count.toString(36)}`;
}

/**
 * Writes attributes into the first element of the markup, such as a trigger.
 * Returns nothing when the markup holds no element.
 *
 * Astro hands a component the `slot` attribute it was placed with, and the
 * component prints it. It has done its work by now, so it is taken off.
 */
export function wire(html: string, attrs: Record<string, string>): string | undefined {
  for (const tag of tags(html)) {
    if (!tag.closing) return rewrite(html, [{ tag, set: { ...attrs, slot: undefined } }]);
  }
  return undefined;
}

export interface Adoption {
  /** The class of the component that is adopted. */
  class: string;
  /** Only where it sits inside this element. */
  inside: { element: string; attrs: Record<string, string> };
  /** What it carries when nothing was decided for it: its own defaults. */
  from: Record<string, string | undefined>;
  /** What it gets here. */
  attrs: Record<string, string>;
}

/**
 * Gives our components the attributes they should have inside a certain
 * element. Only where they still carry their default: markup cannot tell a
 * default from the same value written by hand, so both are replaced.
 */
export function adopt(html: string, rules: readonly Adoption[]): string {
  const edits: Edit[] = [];
  // How deep we are inside each rule's element. Zero means outside.
  const depth = rules.map(() => 0);
  for (const tag of tags(html)) {
    rules.forEach((rule, index) => {
      const open = depth[index] ?? 0;
      if (tag.name === rule.inside.element) {
        const enters = Object.entries(rule.inside.attrs).every(
          ([name, value]) => tag.attrs.get(name)?.toLowerCase() === value,
        );
        if (tag.closing) depth[index] = Math.max(0, open - 1);
        else if (open > 0 || enters) depth[index] = open + 1;
        return;
      }
      if (tag.closing || open === 0) return;
      const ours = (tag.attrs.get("class") ?? "").split(/\s+/).includes(rule.class);
      const untouched = Object.entries(rule.from).every(
        ([name, value]) => tag.attrs.get(name) === value,
      );
      if (ours && untouched) edits.push({ tag, set: rule.attrs });
    });
  }
  return rewrite(html, edits);
}

/** Finds the first of these elements and makes sure it has an id. */
export function name(
  html: string,
  elements: readonly string[],
  fallback: string,
): { html: string; id: string } | undefined {
  for (const tag of tags(html)) {
    if (tag.closing || !elements.includes(tag.name)) continue;
    const id = decode(tag.attrs.get("id") ?? "");
    if (id) return { html, id };
    return { html: rewrite(html, [{ tag, set: { id: fallback } }]), id: fallback };
  }
  return undefined;
}

/** Our controls that are a wrapper around the element a label points at. */
const WRAPPERS = ["in-multiselect"];

/**
 * The control in a piece of markup: its first element. One of our composed
 * controls is a wrapper, and there the control is the button inside it.
 */
function controlTag(html: string): Tag | undefined {
  let wrapper: Tag | undefined;
  for (const tag of tags(html)) {
    if (tag.closing) continue;
    if (wrapper) {
      if (tag.name === "button") return tag;
      continue;
    }
    const classes = (tag.attrs.get("class") ?? "").split(/\s+/);
    if (!WRAPPERS.some((name) => classes.includes(name))) return tag;
    wrapper = tag;
  }
  return wrapper;
}

/**
 * Ties a control to the parts around it. The control is the first element of
 * the markup. It keeps its id or gets one, and the parts that are present are
 * added to what already describes it. Returns nothing when the markup holds
 * no element.
 */
export function control(
  html: string,
  fallbackId: () => string,
  describes: Record<string, boolean>,
  marks: Record<string, string>,
): { html: string; id: string } | undefined {
  const tag = controlTag(html);
  if (!tag) return undefined;
  const id = decode(tag.attrs.get("id") ?? "") || fallbackId();
  const describedBy = [
    decode(tag.attrs.get("aria-describedby") ?? ""),
    ...Object.entries(describes).map(([part, there]) => (there ? `${id}-${part}` : "")),
  ]
    .filter(Boolean)
    .join(" ");
  const set = { id, ...(describedBy ? { "aria-describedby": describedBy } : {}), ...marks };
  return { html: rewrite(html, [{ tag, set }]), id };
}

/**
 * Turns every `<option>` into a row of a multi-select: a label around a
 * checkbox. `value` and `disabled` move to the checkbox, `selected` becomes
 * `checked`, and anything else the option carried stays on the row.
 */
export function rows(html: string, name: string | undefined): string {
  let out = "";
  let at = 0;
  for (const tag of tags(html)) {
    if (tag.name !== "option") continue;
    out += html.slice(at, tag.start);
    at = tag.end;
    if (tag.closing) {
      out += "</label>";
      continue;
    }
    const row = new Map(tag.attrs);
    const box = new Map([
      ["class", "in-checkbox"],
      ["type", "checkbox"],
    ]);
    if (name !== undefined) box.set("name", encode(name));
    const value = row.get("value");
    if (value !== undefined) box.set("value", value);
    if (row.has("selected")) box.set("checked", "");
    if (row.has("disabled")) box.set("disabled", "");
    for (const moved of ["value", "selected", "disabled"]) row.delete(moved);
    const own = row.get("class");
    row.delete("class");
    const label = new Map([["class", own ? `in-choice ${own}` : "in-choice"], ...row]);
    out += `<label${print(label)}><input${print(box)}>`;
  }
  return out + html.slice(at);
}

/** Whether a prop that takes content was given any. */
export const present = (content: unknown): boolean =>
  content !== undefined && content !== null && content !== false && content !== "";

/** An option given as data: its value, what it shows, and any attribute of `<option>`. */
export interface OptionData {
  value: string;
  /** What the option shows, as text. Without it, the value. */
  content?: string | number | undefined;
}

/** Text as markup: what it says, never a tag. */
const text = (value: string): string =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

/**
 * Options given as data, as the `<option>`s they stand for. A string is both
 * the value and the text. Of the other attributes, `true` is written bare and
 * `false`, null and undefined are left out, as a framework prints them.
 */
export function options(list: readonly (string | OptionData)[]): string {
  return list
    .map((option) => {
      if (typeof option === "string") {
        return `<option value="${encode(option)}">${text(option)}</option>`;
      }
      const { content, ...attrs } = option;
      const written = new Map<string, string>();
      for (const [name, value] of Object.entries(attrs) as [string, unknown][]) {
        if (value === true) written.set(name, "");
        // An attribute holds text: a string, or a number written as one.
        else if (typeof value === "string" || typeof value === "number") {
          written.set(name, encode(String(value)));
        }
      }
      return `<option${print(written)}>${text(String(content ?? option.value))}</option>`;
    })
    .join("");
}
