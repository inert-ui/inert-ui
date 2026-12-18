// The Astro template: a description in, the source of one .astro component out.
//
// An Astro component renders on the server only, so it takes no callbacks.
// It cannot be handed an element either: what React passes as a prop arrives
// here as a named slot, already rendered to text. A component that wires what
// it holds therefore reads that text and writes the attributes into it. The
// helpers for that are in generator/runtime/markup.ts.
//
// One prop needs script: `inOpen`. There is no state to follow here, so it
// means "open when the page loads": the dialog is marked with `data-open`, and
// a page that prints one gets generator/runtime/open-on-load.ts.
import {
  code,
  dataAttribute,
  headNames,
  headParts,
  headSuffix,
  isVoid,
  stylesheets,
  type Description,
  type Inner,
} from "../components/describe.ts";

/** Default attributes that Astro knows as booleans. In a description they are written as HTML writes them: `open: ""`. */
const BOOLEAN = new Set(["open"]);

const literal = (value: unknown): string => JSON.stringify(value);
// Attributes browsers have and astro's HTMLAttributes do not list yet.
const ASTRO_UNKNOWN = new Set(["switch"]);

/** `inTrigger` is the slot `trigger`. */
export const slotName = (prop: string): string => prop.charAt(2).toLowerCase() + prop.slice(3);

const innerHtml = (nodes: readonly Inner[]): string =>
  nodes
    .map(({ element, children }) => `<${element}>${innerHtml(children ?? [])}</${element}>`)
    .join("");

const objectSource = (
  attrs: Record<string, string | undefined>,
  value: (v: string | undefined) => string = literal,
): string =>
  `{ ${Object.entries(attrs)
    .map(([name, v]) => `${/^[a-z]\w*$/i.test(name) ? name : literal(name)}: ${value(v)}`)
    .join(", ")} }`;

export function astro(d: Description, all: readonly Description[]): string {
  const variants = Object.entries(d.variants ?? {});
  const wires = Object.entries(d.wires ?? {});
  const parts = Object.entries(d.parts ?? {});
  const adopts = d.adopts ?? [];

  const classes = d.builds ? [d.builds.class, d.class] : [d.class];
  const hasInner = !!d.inner?.length;
  const wired = wires.length > 0;
  const wrapsControl = parts.length > 0;
  const walksTree = adopts.length > 0 || !!d.namedBy;
  const label = d.label;
  const opens = d.opens;
  const head = headParts(d);
  const needsId = wired || walksTree || headNames(d) || !!opens;
  // The head part that names the component, if one does.
  const titled = head.find(([, p]) => p.names === "aria-labelledby")?.[0];
  if (hasInner && isVoid(d)) throw new Error(`${d.name}: <${d.element}> cannot hold inner markup`);

  // ---- Types
  const doc = (text: string): string => `  /** inert-ui: ${text} */\n`;
  const members = [
    ...variants.map(
      ([prop, v]) =>
        doc(`${v.doc} Sets ${code(dataAttribute(prop))}.`) +
        `  ${prop}?: ${v.values.map(literal).join(" | ")} | undefined;`,
    ),
    ...(opens
      ? [
          doc(`${opens.doc} In Astro it is read once: the dialog opens when the page loads.`) +
            `  ${opens.prop}?: boolean | undefined;`,
        ]
      : []),
    ...parts.map(([prop, p]) => doc(p.doc) + `  ${prop}?: string | false | null | undefined;`),
    ...(label ? [doc(label.doc) + `  ${label.prop}?: string | false | null | undefined;`] : []),
    ...head.map(([prop, p]) => doc(p.doc) + `  ${prop}?: string | false | null | undefined;`),
  ];
  const native = `HTMLAttributes<"${d.element}">`;
  const propsType = members.length
    ? `interface Props extends ${native} {\n${members.join("\n")}\n}`
    : `type Props = ${native};`;

  const destructured = [
    ...variants.map(([prop]) => prop),
    ...(opens ? [opens.prop] : []),
    ...parts.map(([prop]) => prop),
    ...(label ? [label.prop] : []),
    ...head.map(([prop]) => prop),
    ...(needsId ? ["id"] : []),
    "class: className",
    "...rest",
  ];

  // ---- Statements after the props are taken apart
  const statements: string[] = [];
  const constants: string[] = [];
  if (hasInner && d.inner) constants.push(`const INNER = ${literal(innerHtml(d.inner))};`);

  if (needsId) {
    statements.push(
      "// An id is not state. It only ties the parts of this component together.",
      "const target = id ?? nextId(Astro.locals);",
    );
  }
  for (const [prop, w] of wires) {
    const slot = slotName(prop);
    const added = objectSource(w.attrs, (v) => (v === "$id" ? "target" : literal(v)));
    statements.push(
      `// ${w.doc}`,
      `const ${slot}Slot = Astro.slots.has(${literal(slot)}) ? await Astro.slots.render(${literal(slot)}) : "";`,
      `const ${slot} = wire(${slot}Slot, ${added}) ?? ${slot}Slot;`,
    );
  }
  if (walksTree) {
    statements.push(
      `let content = Astro.slots.has("default") ? await Astro.slots.render("default") : "";`,
    );
    if (adopts.length) {
      const rules = adopts.map((a) => {
        const adopted = all.find((other) => other.name === a.component);
        if (!adopted) throw new Error(`${d.name}: adopts ${a.component}, which is not a component`);
        const from = Object.fromEntries(
          Object.keys(a.attrs).map((name) => [name, adopted.attrs?.[name]]),
        );
        return `  // ${a.doc}\n  { class: ${literal(adopted.class)}, inside: { element: ${literal(a.inside.element)}, attrs: ${objectSource(a.inside.attrs)} }, from: ${objectSource(from, (v) => (v === undefined ? "undefined" : literal(v)))}, attrs: ${objectSource(a.attrs)} },`;
      });
      constants.push(`const ADOPTS: readonly Adoption[] = [\n${rules.join("\n")}\n];`);
      statements.push("content = adopt(content, ADOPTS);");
    }
    if (d.namedBy) {
      constants.push(`const NAMED_BY: readonly string[] = ${literal(d.namedBy.elements)};`);
      statements.push(
        `// ${d.namedBy.doc} A name the consumer gave wins.`,
        `const named = present(rest["aria-label"]) || present(rest["aria-labelledby"]);`,
        ...(titled ? [`// ${titled} names it too, and then nothing inside is looked for.`] : []),
        `const title = named${titled ? ` || present(${titled})` : ""} ? undefined : name(content, NAMED_BY, \`\${target}-title\`);`,
        "if (title) content = title.html;",
      );
    }
  }
  if (wrapsControl) {
    const describing = parts
      .filter(([, p]) => p.describes)
      .map(([prop, p]) => `${p.describes ?? ""}: present(${prop})`);
    const marks = parts
      .filter(([, p]) => p.marks)
      .map(([prop, p]) => `...(present(${prop}) ? ${objectSource(p.marks ?? {})} : {})`);
    statements.push(
      "// The control is the first element in the slot. It keeps its id or gets one.",
      `const slot = Astro.slots.has("default") ? await Astro.slots.render("default") : "";`,
      `const wired = control(slot, () => nextId(Astro.locals), { ${describing.join(", ")} }, { ${marks.join(", ")} }) ?? { html: slot, id: nextId(Astro.locals) };`,
      "const controlId = wired.id;",
    );
  }

  // ---- The element
  //
  // Nothing may be printed between a tag and what it holds: a line break there
  // is a text node, and inside a button or a badge it shows as a space. So the
  // markup breaks only inside a tag or inside braces, where a break means nothing.
  // Astro prints a written attribute and a spread one side by side, so a
  // default and the consumer's own value for it would both appear. They are
  // merged here instead, in the order the contract asks for: defaults, then
  // what the consumer passed, then what the component decides.
  const wiredSlots = wires.map(([prop]) => slotName(prop));
  // What needs the element to have an id, whether or not the consumer wrote one.
  const pointedAt = [...wiredSlots, ...(opens ? [opens.prop] : [])];
  const merged = [
    ...Object.entries(d.attrs ?? {}).map(
      ([name, value]) =>
        // Astro leaves out a boolean attribute it knows when it is given an empty string.
        `${literal(name)}: ${value === "" && BOOLEAN.has(name) ? "true" : literal(value)}`,
    ),
    "...rest",
    ...(pointedAt.length ? [`id: ${pointedAt.join(" || ")} ? target : id`] : []),
    ...(needsId && !pointedAt.length ? ["id"] : []),
    ...(d.namedBy
      ? [
          `"aria-labelledby": named ? rest["aria-labelledby"] : ${titled ? `present(${titled}) ? \`\${target}${headSuffix(titled)}\` : ` : ""}title?.id`,
        ]
      : []),
    // A head part points the component at itself. An attribute the consumer set wins.
    ...head
      .filter(([, p]) => p.names && !(p.names === "aria-labelledby" && d.namedBy))
      .map(
        ([prop, p]) =>
          `${literal(p.names)}: rest[${literal(p.names)}] ?? (present(${prop}) ? \`\${target}${headSuffix(prop)}\` : undefined)`,
      ),
    ...variants.map(([prop]) => `${literal(dataAttribute(prop))}: ${prop}`),
    // The mark the script looks for. Not printed unless the prop is true.
    ...(opens ? [`${literal(dataAttribute(opens.prop))}: ${opens.prop} ? "" : undefined`] : []),
  ];
  const plain = merged.length === 1;
  const unknown = Object.keys(d.attrs ?? {}).some((name) => ASTRO_UNKNOWN.has(name));
  // An attribute astro's types do not know yet, such as `switch`, still prints.
  if (!plain)
    statements.push(
      `const attrs: ${native}${unknown ? " & Record<string, unknown>" : ""} = { ${merged.join(", ")} };`,
    );
  const attributes = [
    plain ? "{...rest}" : "{...attrs}",
    `class:list={[${classes.map(literal).join(", ")}, className]}`,
  ];

  const partMarkup = (place: "before" | "after"): string =>
    parts
      .filter(([, p]) => p.place === place)
      .map(([prop, p]) => {
        const attrs = [
          `class=${literal(p.class)}`,
          ...(p.describes ? [`id={controlId + ${literal(`-${p.describes}`)}}`] : []),
          ...Object.entries(p.attrs ?? {}).map(([name, value]) =>
            value === "$id" ? `${name}={controlId}` : `${name}=${literal(value)}`,
          ),
        ].join(" ");
        return `{\n  present(${prop}) ? <${p.element} ${attrs}>{${prop}}</${p.element}> : null\n}`;
      })
      .join("");

  let inside = "<slot />";
  if (hasInner) inside = "<Fragment set:html={INNER} /><slot />";
  if (walksTree) inside = "<Fragment set:html={content} />";
  if (wrapsControl) {
    inside = `${partMarkup("before")}<Fragment set:html={wired.html} />${partMarkup("after")}`;
  }
  if (d.head) {
    const shown = head.map(([prop]) => `present(${prop})`).join(" || ");
    const pieces = head
      .map(([prop, p]) => {
        const id = p.names ? ` id={\`\${target}${headSuffix(prop)}\`}` : "";
        return p.element
          ? `{present(${prop}) ? <${p.element}${id}>{${prop}}</${p.element}> : null}`
          : `{${prop}}`;
      })
      .join("");
    const headClass = d.head.class ? ` class=${literal(d.head.class)}` : "";
    const opened = `<${d.head.element}${headClass}>${pieces}</${d.head.element}>`;
    inside = d.head.body
      ? `{${shown} ? <Fragment>${opened}<${d.head.body.element} class=${literal(d.head.body.class)}>${inside}</${d.head.body.element}></Fragment> : <Fragment>${inside}</Fragment>}`
      : `{${shown} ? ${opened} : null}${inside}`;
    if (d.head.close) {
      inside += d.head.close.form
        ? `{${shown} ? <form method="dialog"><button class=${literal(d.head.close.class)} type="submit" aria-label=${literal(d.head.close.label)}></button></form> : null}`
        : `{${shown} ? <button class=${literal(d.head.close.class)} type="button" commandfor={target} command="close" aria-label=${literal(d.head.close.label)}></button> : null}`;
    }
  }

  const wireMarkup = (place: "before" | "after"): string =>
    wires
      .filter(([, w]) => w.place === place)
      .map(([prop]) => `<Fragment set:html={${slotName(prop)}} />`)
      .join("");

  const open = (separator: string): string =>
    `${wireMarkup("before")}<${d.element}${separator}${attributes.join(separator)}`;
  // The script is printed with the dialog that asks for it, and with no other.
  const script = opens
    ? `{${opens.prop} ? <script>import { openOnLoad } from "./open-on-load.ts"; openOnLoad();</script> : null}`
    : "";
  const close = isVoid(d) ? " />" : `>${inside}</${d.element}>${wireMarkup("after")}${script}`;
  const oneLine = `${open(" ")}${close}`;
  let element =
    oneLine.length <= 100 && !oneLine.includes("\n")
      ? oneLine
      : `${open("\n  ")}\n${close.trimStart()}`;
  // The label holds the control and its text, with nothing printed between them.
  if (label) {
    const control = oneLine.replace(/\n/g, " ");
    const text = `{${label.prop}}`;
    const held = label.place === "before" ? `${text}${control}` : `${control}${text}`;
    element = `{\n  present(${label.prop}) ? <label class=${literal(label.class)}>${held}</label> : ${control}\n}`;
  }

  // ---- Imports
  const helpers = [
    ...(adopts.length ? ["adopt", "type Adoption"] : []),
    ...(wrapsControl ? ["control"] : []),
    ...(d.namedBy ? ["name"] : []),
    ...(needsId || wrapsControl ? ["nextId"] : []),
    ...(d.namedBy || wrapsControl || label || head.length ? ["present"] : []),
    ...(wired ? ["wire"] : []),
  ];
  const imports = [
    `import type { HTMLAttributes } from "astro/types";`,
    helpers.length ? `import { ${helpers.join(", ")} } from "./markup.ts";` : "",
    ...stylesheets(d).map((file) => `import "../../css/${file}";`),
  ].filter(Boolean);

  const slots = [
    ...wires.map(([prop, w]) => `// Slot ${code(slotName(prop))}: ${w.doc}`),
    ...(wrapsControl
      ? ["// Default slot: the control. One element, such as an Input or a Select."]
      : []),
  ];

  const frontmatter = [
    "// Generated by inert-ui from components/. Do not edit.",
    "//",
    `// ${d.summary} Prints ${code(`<${d.element} class="${classes.join(" ")}">`)}.`,
    ...slots,
    ...imports,
    "",
    propsType,
    ...(constants.length ? ["", ...constants] : []),
    "",
    `const { ${destructured.join(", ")} } = Astro.props;`,
    ...statements,
  ].join("\n");

  return `---\n${frontmatter}\n---\n\n${element}\n`;
}
