// The Svelte 5 template: a description in, the source of one component out.
//
// A Svelte component is its own file, like an Astro one, and it is printed
// exactly: a line break between a tag and what it holds would be content.
//
// Wiring is the part that is Svelte's own. A component cannot read or change
// what it was handed, so it offers the attributes through context and our
// components inside take them. The helpers are in generator/runtime/context.ts.
// Two things other frameworks do unasked cannot be done at all: a Button in a
// Dialog's closing form is not turned into a submit button, and the dialog is
// not named from its heading. The consumer writes both.
//
// One prop needs script: `inOpen`. Its effect is the only one a component has,
// and what it runs is in generator/runtime/open.ts.
import {
  code,
  dataAttribute,
  type Description,
  headNames,
  headParts,
  headSuffix,
  isVoid,
  NUMERIC,
  stylesheets,
} from "../components/describe.ts";

/** Default attributes that are booleans in HTML. In a description they are written as HTML writes them: `open: ""`. */
const BOOLEAN = new Set(["open"]);

/** Where a callback reads its value: the element itself, or the control inside that changed. */
const READ_FROM = {
  self: "event.currentTarget",
  target: "(event.target as HTMLInputElement)",
} as const;

/** What a callback is handed. Whether something is open is asked of the element: a popover has no `open` property. */
const reading = (c: { read: string; from?: "target" }): string =>
  c.read === "open" ? "isOpen(event.currentTarget)" : `${READ_FROM[c.from ?? "self"]}.${c.read}`;

const literal = (value: unknown): string => JSON.stringify(value);

/** Svelte writes a native event as an attribute in lower case: `oninput`. */
const handlerName = (event: string): string => `on${event}`;

/** Elements that can be the trigger of a Dialog, a Popover or a Menu. */
const TRIGGERS = new Set(["button"]);
/** Elements that can be the one control of a Field. */
const CONTROLS = new Set(["input", "select", "textarea"]);

export function svelte(d: Description): string {
  const variants = Object.entries(d.variants ?? {});
  const callbacks = Object.entries(d.callbacks ?? {});
  const wires = Object.entries(d.wires ?? {});
  const parts = Object.entries(d.parts ?? {});
  const handlers = [...new Set(callbacks.map(([, c]) => handlerName(c.event)))];

  const classes = d.builds ? [d.builds.class, d.class] : [d.class];
  const wired = wires.length > 0;
  const wrapsControl = parts.length > 0;
  const label = d.label;
  const opens = d.opens;
  const head = headParts(d);
  const needsId = wired || headNames(d) || !!opens;
  const takes = TRIGGERS.has(d.element) ? "trigger" : CONTROLS.has(d.element) ? "control" : "";
  if (d.inner?.length) throw new Error(`${d.name}: inner markup is written by hand in Svelte`);

  // ---- Types
  const doc = (text: string): string => `    /** inert-ui: ${text} */\n`;
  const members = [
    ...variants.map(
      ([prop, v]) =>
        doc(`${v.doc} Sets ${code(dataAttribute(prop))}.`) +
        `    ${prop}?: ${v.values.map(literal).join(" | ")} | undefined;`,
    ),
    ...(opens ? [doc(opens.doc) + `    ${opens.prop}?: boolean | undefined;`] : []),
    ...callbacks.map(
      ([prop, c]) =>
        doc(c.doc) +
        `    ${prop}?: ((${c.read}: ${c.read === "value" ? "string" : "boolean"}) => void) | undefined;`,
    ),
    ...wires.map(
      ([prop, w]) =>
        doc(
          `${w.doc} Pass a snippet: our components inside it are wired for you; spread the snippet's argument on any other element.`,
        ) + `    ${prop}?: Snippet<[Attrs]> | undefined;`,
    ),
    ...parts.map(([prop, p]) => doc(p.doc) + `    ${prop}?: string | false | null | undefined;`),
    ...(label ? [doc(label.doc) + `    ${label.prop}?: string | false | null | undefined;`] : []),
    ...head.map(([prop, p]) => doc(p.doc) + `    ${prop}?: string | false | null | undefined;`),
    ...(wrapsControl
      ? [
          "    /** The control the field is for: one element, such as an Input or a Select. Ours is wired for you; spread the snippet's argument on any other element. */",
          "    children?: Snippet<[Attrs]> | undefined;",
        ]
      : []),
  ];
  // An interface cannot extend an indexed type, so the element's own
  // attributes get a name first.
  const native = `  type Native = SvelteHTMLElements[${literal(d.element)}];\n`;
  const base = wrapsControl ? `Omit<Native, "children">` : "Native";
  const propsType =
    native +
    (members.length
      ? `  interface Props extends ${base} {\n${members.join("\n")}\n  }`
      : `  type Props = ${base};`);

  // A textarea holds no markup in Svelte: its text is its `value`.
  const holdsContent = !isVoid(d) && d.element !== "textarea";
  const destructured = [
    ...variants.map(([prop]) => prop),
    ...(opens ? [opens.prop] : []),
    ...callbacks.map(([prop]) => prop),
    ...handlers,
    ...wires.map(([prop]) => prop),
    ...parts.map(([prop]) => prop),
    ...(label ? [label.prop] : []),
    ...head.map(([prop]) => prop),
    ...(needsId ? ["id"] : []),
    "class: className",
    ...(holdsContent ? ["children"] : []),
    "...rest",
  ];

  // ---- Statements after the props are taken apart
  const statements: string[] = [];
  if (needsId) {
    statements.push(
      "// An id is not state. It only ties the parts of this component together.",
      "const generatedId = $props.id();",
      "const target = $derived(id ?? generatedId);",
    );
  }
  if (opens) {
    statements.push(
      `// ${opens.prop} needs script. This does nothing until the prop is passed, and never runs on the server.`,
      `$effect(() => { if (${opens.prop} !== undefined) setOpen(document.getElementById(target), ${opens.prop}); });`,
    );
  }
  if (wrapsControl) {
    const describing = parts
      .filter(([, p]) => p.describes)
      .map(([prop, p]) => `${p.describes ?? ""}: present(${prop})`);
    const marks = parts
      .filter(([, p]) => p.marks)
      .flatMap(([prop, p]) =>
        Object.entries(p.marks ?? {}).map(
          ([name, value]) => `${literal(name)}: present(${prop}) ? ${literal(value)} : undefined`,
        ),
      );
    statements.push(
      "// An id is not state. In Svelte the Field writes the control's id: the label",
      "// is printed before the control, so it cannot ask the control for one.",
      "const controlId = $props.id();",
      `const control: Offered = (own) => tie(controlId, own, { ${describing.join(", ")} }, { ${marks.join(", ")} });`,
      `offer("control", control);`,
    );
  }
  if (takes === "trigger") {
    statements.push(
      "// The trigger of a Dialog, a Popover or a Menu is pointed at it here.",
      `const trigger = take("trigger");`,
    );
  }
  if (takes === "control") {
    statements.push(
      "// In a Field, this is the control its label, hint and error belong to.",
      `const field = take("control");`,
    );
  }

  // ---- The element
  //
  // In the order the contract asks for: defaults, then what the consumer
  // passed, then what the component decides.
  // What needs the element to have an id, whether or not the consumer wrote one.
  const pointedAt = [
    ...wires.map(([prop]) => prop),
    ...(opens ? [`${opens.prop} !== undefined`] : []),
  ];
  const attributes = [
    ...Object.entries(d.attrs ?? {}).map(([name, value]) =>
      // Svelte types a boolean attribute as one, so it is written bare.
      value === "" && BOOLEAN.has(name)
        ? name
        : NUMERIC.has(name)
          ? `${name}={${value}}`
          : `${name}=${literal(value)}`,
    ),
    "{...rest}",
    ...(takes === "trigger" ? ["{...trigger?.()}"] : []),
    ...(takes === "control" ? ["{...field?.(rest)}"] : []),
    ...(pointedAt.length ? [`id={${pointedAt.join(" || ")} ? target : id}`] : []),
    ...(needsId && !pointedAt.length ? ["id={id}"] : []),
    // A head part points the component at itself. A name the consumer gave wins.
    ...head
      .filter(([, p]) => p.names)
      .map(([prop, p]) =>
        p.names === "aria-labelledby"
          ? `aria-labelledby={rest["aria-label"] != null || rest["aria-labelledby"] != null ? rest["aria-labelledby"] : present(${prop}) ? target + ${literal(headSuffix(prop))} : undefined}`
          : `${p.names ?? ""}={rest[${literal(p.names)}] ?? (present(${prop}) ? target + ${literal(headSuffix(prop))} : undefined)}`,
      ),
    `class={[${classes.map(literal).join(", ")}, className]}`,
    ...variants.map(([prop]) => `${dataAttribute(prop)}={${prop}}`),
    ...handlers.map((handler) => {
      const mine = callbacks.filter(([, c]) => handlerName(c.event) === handler);
      const passed = mine.map(([prop]) => prop).join(" || ");
      const calls = mine.map(([prop, c]) => `${prop}?.(${reading(c)});`).join(" ");
      // The consumer's own native handler runs first, and nothing is attached
      // unless a callback was passed.
      return `${handler}={${passed} ? (event) => { ${handler}?.(event); ${calls} } : ${handler}}`;
    }),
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
        return `{#if present(${prop})}<${p.element} ${attrs}>{${prop}}</${p.element}>{/if}`;
      })
      .join("");

  let inside = "{@render children?.()}";
  if (wrapsControl) {
    inside = `${partMarkup("before")}{@render children?.(control())}${partMarkup("after")}`;
  }
  if (d.head) {
    const shown = head.map(([prop]) => `present(${prop})`).join(" || ");
    const pieces = head
      .map(([prop, p]) => {
        const id = p.names ? ` id={target + ${literal(headSuffix(prop))}}` : "";
        return p.element
          ? `{#if present(${prop})}<${p.element}${id}>{${prop}}</${p.element}>{/if}`
          : `{${prop}}`;
      })
      .join("");
    const headClass = d.head.class ? ` class=${literal(d.head.class)}` : "";
    const opened = `<${d.head.element}${headClass}>${pieces}</${d.head.element}>`;
    inside = d.head.body
      ? `{#if ${shown}}${opened}<${d.head.body.element} class=${literal(d.head.body.class)}>${inside}</${d.head.body.element}>{:else}${inside}{/if}`
      : `{#if ${shown}}${opened}{/if}${inside}`;
    if (d.head.close) {
      inside += d.head.close.form
        ? `{#if ${shown}}<form method="dialog"><button class=${literal(d.head.close.class)} type="submit" aria-label=${literal(d.head.close.label)}></button></form>{/if}`
        : `{#if ${shown}}<button class=${literal(d.head.close.class)} type="button" commandfor={target} command="close" aria-label=${literal(d.head.close.label)}></button>{/if}`;
    }
  }

  const wireMarkup = (place: "before" | "after"): string =>
    wires
      .filter(([, w]) => w.place === place)
      .map(([prop, w]) => {
        const added = Object.entries(w.attrs)
          .map(([name, v]) => `${name}: ${v === "$id" ? "target" : literal(v)}`)
          .join(", ");
        return `{#if ${prop}}<Trigger attrs={{ ${added} }} content={${prop}} />{/if}`;
      })
      .join("");

  // A box that scrolls takes focus so that the keyboard can scroll it. Svelte's
  // checker would call that a mistake on an element with no action of its own.
  const scrolls = d.attrs?.tabindex
    ? "<!-- svelte-ignore a11y_no_noninteractive_tabindex -->\n"
    : "";
  const open = `${wireMarkup("before")}${scrolls}<${d.element}\n  ${attributes.join("\n  ")}\n`;
  let element = isVoid(d)
    ? `${open}/>`
    : `${open}>${holdsContent ? inside : ""}</${d.element}>${wireMarkup("after")}`;
  // The label holds the control and its text, with nothing printed between them.
  if (label) {
    const text = `{${label.prop}}`;
    const held = label.place === "before" ? `${text}${element}` : `${element}${text}`;
    element = `{#if present(${label.prop})}<label class=${literal(label.class)}>${held}</label>{:else}${element}{/if}`;
  }

  // ---- Imports
  const hearsOpen = callbacks.some(([, c]) => c.read === "open");
  const helpers = [
    ...(wrapsControl ? ["offer", "tie", "type Offered"] : []),
    ...(wrapsControl || label || head.length ? ["present"] : []),
    ...(takes ? ["take"] : []),
    ...(wired || wrapsControl ? ["type Attrs"] : []),
  ];
  const imports = [
    wired || wrapsControl ? `import type { Snippet } from "svelte";` : "",
    `import type { SvelteHTMLElements } from "svelte/elements";`,
    helpers.length ? `import { ${helpers.join(", ")} } from "./context.ts";` : "",
    opens || hearsOpen
      ? `import { ${[...(hearsOpen ? ["isOpen"] : []), ...(opens ? ["setOpen"] : [])].join(", ")} } from "./open.ts";`
      : "",
    wired ? `import Trigger from "./Trigger.svelte";` : "",
    ...stylesheets(d).map((file) => `import "../../css/${file}";`),
  ].filter(Boolean);

  const script = [
    ...imports,
    "",
    propsType,
    "",
    `let { ${destructured.join(", ")} }: Props = $props();`,
    ...statements,
  ]
    .map((line) => (line && !line.startsWith("  ") ? `  ${line}` : line))
    .join("\n");

  return `<!-- Generated by inert-ui from components/. Do not edit. -->
<!--
  @component
  inert-ui: ${d.summary} Prints ${code(`<${d.element} class="${classes.join(" ")}">`)}.
-->
<script lang="ts">
${script}
</script>

${element}
`;
}
