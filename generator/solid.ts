// The Solid 2 template: a description in, the source of one component out.
//
// Props are never destructured in Solid. The component reads them where they
// are used and passes on the rest with `omit`.
//
// Wiring is the creative part (principle 10). A created element cannot be
// handed new props in Solid, so a component that wires what it holds reads
// what was rendered and writes the attributes there: into the markup on the
// server, onto the nodes in the browser. Both live in generator/runtime/wire.ts, and
// the consumer writes the same thing they would write in React.
//
// One prop needs script: `inOpen`. The effect behind it is in
// generator/runtime/follow.ts, and is created only when the prop is passed.
import {
  code,
  dataAttribute,
  type Description,
  headNames,
  headParts,
  headSuffix,
  type Inner,
  isVoid,
  NUMERIC,
  stylesheets,
} from "../components/describe.ts";

/** The native event behind a callback, as a Solid prop. */
const handlerName = (event: string): string =>
  `on${event.charAt(0).toUpperCase()}${event.slice(1)}`;

const READ_TYPE = { value: "string", checked: "boolean", open: "boolean" } as const;

/** Where a callback reads its value: the element itself, or the control inside that changed. */
const READ_FROM = {
  self: "event.currentTarget",
  target: "(event.target as HTMLInputElement)",
} as const;

/** What a callback is handed. Whether something is open is asked of the element: a popover has no `open` property. */
const reading = (c: { read: string; from?: "target" }): string =>
  c.read === "open" ? "isOpen(event.currentTarget)" : `${READ_FROM[c.from ?? "self"]}.${c.read}`;

const doc = (text: string, indent = ""): string => `${indent}/** inert-ui: ${text} */\n`;
const literal = (value: unknown): string => JSON.stringify(value);

const objectSource = (
  attrs: Record<string, string | undefined>,
  value: (v: string | undefined) => string = literal,
): string =>
  `{ ${Object.entries(attrs)
    .map(([name, v]) => `${/^[a-z]\w*$/i.test(name) ? name : literal(name)}: ${value(v)}`)
    .join(", ")} }`;

function innerJsx(nodes: readonly Inner[]): string {
  return nodes
    .map(({ element, children }) =>
      children?.length ? `<${element}>${innerJsx(children)}</${element}>` : `<${element} />`,
    )
    .join("");
}

export function solid(d: Description, all: readonly Description[]): string {
  const variants = Object.entries(d.variants ?? {});
  const callbacks = Object.entries(d.callbacks ?? {});
  const wires = Object.entries(d.wires ?? {});
  const parts = Object.entries(d.parts ?? {});
  const adopts = d.adopts ?? [];
  const handlers = [...new Set(callbacks.map(([, c]) => handlerName(c.event)))];

  const classes = d.builds ? [d.builds.class, d.class] : [d.class];
  const hasInner = !!d.inner?.length;
  const wired = wires.length > 0;
  const wrapsControl = parts.length > 0;
  const walksTree = adopts.length > 0 || !!d.namedBy;
  const label = d.label;
  const opens = d.opens;
  const head = headParts(d);
  const hasHead = head.length > 0;
  const needsId = wired || walksTree || headNames(d) || !!opens;
  // The head part that names the component, if one does.
  const titled = head.find(([, p]) => p.names === "aria-labelledby")?.[0];
  if (hasInner && isVoid(d)) throw new Error(`${d.name}: <${d.element}> cannot hold inner markup`);

  // ---- Types
  const members = [
    ...variants.map(
      ([prop, v]) =>
        doc(`${v.doc} Sets ${code(dataAttribute(prop))}.`, "  ") +
        `  ${prop}?: ${v.values.map(literal).join(" | ")} | undefined;`,
    ),
    ...(opens ? [doc(opens.doc, "  ") + `  ${opens.prop}?: boolean | undefined;`] : []),
    ...callbacks.map(
      ([prop, c]) =>
        doc(c.doc, "  ") + `  ${prop}?: ((${c.read}: ${READ_TYPE[c.read]}) => void) | undefined;`,
    ),
    ...wires.map(([prop, w]) => doc(w.doc, "  ") + `  ${prop}?: JSX.Element;`),
    ...parts.map(([prop, p]) => doc(p.doc, "  ") + `  ${prop}?: JSX.Element;`),
    ...(label ? [doc(label.doc, "  ") + `  ${label.prop}?: JSX.Element;`] : []),
    ...head.map(([prop, p]) => doc(p.doc, "  ") + `  ${prop}?: JSX.Element;`),
    ...(wrapsControl
      ? [
          doc("The control the field is for: one element, such as an Input or a Select.", "  ") +
            `  children: JSX.Element;`,
        ]
      : []),
  ];
  const native = `ComponentProps<"${d.element}">`;
  const base = wrapsControl ? `Omit<${native}, "children">` : native;
  const propsType = members.length
    ? `export interface ${d.name}Props extends ${base} {\n${members.join("\n")}\n}`
    : `export type ${d.name}Props = ${base};`;

  // ---- What the component keeps for itself. The rest goes to the element.
  const own = [
    ...variants.map(([prop]) => prop),
    ...(opens ? [opens.prop] : []),
    ...callbacks.map(([prop]) => prop),
    ...handlers,
    ...wires.map(([prop]) => prop),
    ...parts.map(([prop]) => prop),
    ...(label ? [label.prop] : []),
    ...head.map(([prop]) => prop),
    ...(needsId ? ["id"] : []),
    ...(d.namedBy ? ["aria-labelledby"] : []),
    ...head
      .filter(([, p]) => p.names && !(p.names === "aria-labelledby" && d.namedBy))
      .map(([, p]) => p.names ?? ""),
    "class",
    ...(hasInner || wrapsControl || walksTree || hasHead ? ["children"] : []),
  ];

  // ---- Statements before the return
  const statements: string[] = [`const rest = omit(props, ${own.map(literal).join(", ")});`];
  const constants: string[] = [];

  if (needsId || wrapsControl) {
    statements.push(
      "// An id is not state. It only ties the parts of this component together.",
      "const generatedId = `in-${createUniqueId()}`;",
    );
  }
  if (needsId) statements.push("const target = () => props.id || generatedId;");
  if (opens) {
    statements.push(
      `// ${opens.prop} needs script. Nothing is created unless it was passed.`,
      `if (${literal(opens.prop)} in props) follow(target, () => props.${opens.prop});`,
    );
  }
  // Content props are resolved once, however often they are read.
  for (const [prop] of head) statements.push(`const ${prop} = children(() => props.${prop});`);
  if (label) statements.push(`const ${label.prop} = children(() => props.${label.prop});`);
  for (const [prop, w] of wires) {
    const added = objectSource(w.attrs, (v) => (v === "$id" ? "target()" : literal(v)));
    statements.push(
      `// ${w.doc}`,
      `const ${prop} = children(() => props.${prop});`,
      `const ${prop}Wired = createMemo(() => wire(${prop}(), ${added}));`,
    );
  }
  if (walksTree) {
    statements.push("const content = children(() => props.children);");
    let adopted = "content()";
    if (adopts.length) {
      const rules = adopts.map((a) => {
        const other = all.find((candidate) => candidate.name === a.component);
        if (!other) throw new Error(`${d.name}: adopts ${a.component}, which is not a component`);
        const from = Object.fromEntries(
          Object.keys(a.attrs).map((name) => [name, other.attrs?.[name]]),
        );
        return `  // ${a.doc}\n  { class: ${literal(other.class)}, inside: { element: ${literal(a.inside.element)}, attrs: ${objectSource(a.inside.attrs)} }, from: ${objectSource(from, (v) => (v === undefined ? "undefined" : literal(v)))}, attrs: ${objectSource(a.attrs)} },`;
      });
      constants.push(`const ADOPTS: readonly Adoption[] = [\n${rules.join("\n")}\n];`);
      adopted = "adopt(content(), ADOPTS)";
    }
    if (d.namedBy) {
      constants.push(`const NAMED_BY: readonly string[] = ${literal(d.namedBy.elements)};`);
      statements.push(
        `// ${d.namedBy.doc} A name the consumer gave wins.`,
        `const named = () => props["aria-label"] != null || props["aria-labelledby"] != null;`,
        ...(titled ? [`// ${titled} names it too, and then nothing inside is looked for.`] : []),
        `const wired = createMemo(() => named()${titled ? ` || present(${titled}())` : ""} ? { content: ${adopted}, id: undefined } : name(${adopted}, NAMED_BY, target() + "-title"));`,
      );
    } else {
      statements.push(`const wired = createMemo(() => ({ content: ${adopted}, id: undefined }));`);
    }
  }
  if (wrapsControl) {
    for (const [prop] of parts) statements.push(`const ${prop} = children(() => props.${prop});`);
    const describing = parts
      .filter(([, p]) => p.describes)
      .map(([prop, p]) => `${p.describes ?? ""}: present(${prop}())`);
    const marks = parts
      .filter(([, p]) => p.marks)
      .flatMap(([prop, p]) =>
        Object.entries(p.marks ?? {}).map(
          ([name, value]) => `${literal(name)}: present(${prop}()) ? ${literal(value)} : undefined`,
        ),
      );
    statements.push(
      "// The control is the first element inside. It keeps its id or gets one.",
      "const control = children(() => props.children);",
      `const wired = createMemo(() => tie(control(), generatedId, { ${describing.join(", ")} }, { ${marks.join(", ")} }));`,
    );
  }
  for (const handler of handlers) {
    const mine = callbacks.filter(([, c]) => handlerName(c.event) === handler);
    const calls = mine.map(([prop, c]) => `props.${prop}?.(${reading(c)});`).join(" ");
    statements.push(
      "// The consumer's own native handler runs first.",
      `const ${handler} = (event: Event & { currentTarget: ${elementType(d.element)} }) => { call(props.${handler}, event); ${calls} };`,
    );
  }

  // ---- The element
  // What needs the element to have an id, whether or not the consumer wrote one.
  const pointedAt = [
    ...wires.map(([prop]) => `present(${prop}())`),
    ...(opens ? [`props.${opens.prop} !== undefined`] : []),
  ];
  const attributes = [
    ...Object.entries(d.attrs ?? {}).map(([name, value]) =>
      NUMERIC.has(name) ? `${name}={${value}}` : `${name}=${literal(value)}`,
    ),
    "{...rest}",
    ...(pointedAt.length ? [`id={${pointedAt.join(" || ")} ? target() : props.id}`] : []),
    ...(needsId && !pointedAt.length ? ["id={props.id}"] : []),
    ...(d.namedBy
      ? [
          `aria-labelledby={named() ? props["aria-labelledby"] : ${titled ? `present(${titled}()) ? target() + ${literal(headSuffix(titled))} : ` : ""}wired().id}`,
        ]
      : []),
    // A head part points the component at itself. An attribute the consumer set wins.
    ...head
      .filter(([, p]) => p.names && !(p.names === "aria-labelledby" && d.namedBy))
      .map(
        ([prop, p]) =>
          `${p.names ?? ""}={props[${literal(p.names)}] ?? (present(${prop}()) ? target() + ${literal(headSuffix(prop))} : undefined)}`,
      ),
    `class={[${classes.map(literal).join(", ")}, props.class]}`,
    ...variants.map(([prop]) => `${dataAttribute(prop)}={props.${prop}}`),
    // Nothing is attached unless a callback was passed.
    ...handlers.map((handler) => {
      const passed = callbacks
        .filter(([, c]) => handlerName(c.event) === handler)
        .map(([prop]) => `${literal(prop)} in props`)
        .join(" || ");
      return `${handler}={${passed} ? ${handler} : props.${handler}}`;
    }),
  ].join("\n");

  const partJsx = (place: "before" | "after"): string =>
    parts
      .filter(([, p]) => p.place === place)
      .map(([prop, p]) => {
        const attrs = [
          `class=${literal(p.class)}`,
          ...(p.describes ? [`id={wired().id + ${literal(`-${p.describes}`)}}`] : []),
          ...Object.entries(p.attrs ?? {}).map(([name, value]) =>
            value === "$id" ? `${name}={wired().id}` : `${name}=${literal(value)}`,
          ),
        ].join(" ");
        return `<Show when={present(${prop}())}><${p.element} ${attrs}>{${prop}()}</${p.element}></Show>`;
      })
      .join("\n");

  let inside = "";
  if (hasInner && d.inner) inside = `${innerJsx(d.inner)}{props.children}`;
  if (walksTree) inside = "{wired().content}";
  if (wrapsControl) inside = `${partJsx("before")}\n{wired().content}\n${partJsx("after")}`;
  if (d.head) {
    const shown = head.map(([prop]) => `present(${prop}())`).join(" || ");
    const pieces = head
      .map(([prop, p]) => {
        const id = p.names ? ` id={target() + ${literal(headSuffix(prop))}}` : "";
        return p.element
          ? `<Show when={present(${prop}())}><${p.element}${id}>{${prop}()}</${p.element}></Show>`
          : `{${prop}()}`;
      })
      .join("");
    const headClass = d.head.class ? ` class=${literal(d.head.class)}` : "";
    const content = walksTree ? "wired().content" : "props.children";
    const opened = `<${d.head.element}${headClass}>${pieces}</${d.head.element}>`;
    inside = d.head.body
      ? `<Show when={${shown}} fallback={${content}}>${opened}<${d.head.body.element} class=${literal(d.head.body.class)}>{${content}}</${d.head.body.element}></Show>`
      : `<Show when={${shown}}>${opened}</Show>{${content}}`;
    if (d.head.close) {
      inside += d.head.close.form
        ? `<Show when={${shown}}><form method="dialog"><button class=${literal(d.head.close.class)} type="submit" aria-label=${literal(d.head.close.label)} /></form></Show>`
        : `<Show when={${shown}}><button class=${literal(d.head.close.class)} type="button" commandfor={target()} command="close" aria-label=${literal(d.head.close.label)} /></Show>`;
    }
  }
  const element = inside
    ? `<${d.element} ${attributes}>${inside}</${d.element}>`
    : `<${d.element} ${attributes} />`;

  const wireJsx = (place: "before" | "after"): string =>
    wires
      .filter(([, w]) => w.place === place)
      .map(([prop]) => `{${prop}Wired()}`)
      .join("");
  let returned = wired ? `<>${wireJsx("before")}${element}${wireJsx("after")}</>` : element;
  if (label) {
    const text = `{${label.prop}()}`;
    const held = label.place === "before" ? `${text}${element}` : `${element}${text}`;
    returned = `<Show when={present(${label.prop}())} fallback={${element}}><label class=${literal(label.class)}>${held}</label></Show>`;
  }

  // ---- Imports
  const reads = wired || walksTree || wrapsControl;
  const fromSolid = [
    ...(reads || label || hasHead ? ["children"] : []),
    ...(reads ? ["createMemo"] : []),
    ...(reads || needsId ? ["createUniqueId"] : []),
    "omit",
    ...(wrapsControl || label || hasHead ? ["Show"] : []),
  ];
  const helpers = [
    ...(adopts.length ? ["adopt", "type Adoption"] : []),
    ...(handlers.length ? ["call"] : []),
    ...(wrapsControl ? ["control as tie"] : []),
    ...(d.namedBy ? ["name"] : []),
    ...(wrapsControl || wired || label || hasHead ? ["present"] : []),
    ...(wired ? ["wire"] : []),
  ];
  const imports = [
    `import { ${fromSolid.join(", ")} } from "solid-js";`,
    `import type { ComponentProps, JSX } from "@solidjs/web";`,
    helpers.length ? `import { ${helpers.join(", ")} } from "./wire.ts";` : "",
    opens ? `import { follow } from "./follow.ts";` : "",
    callbacks.some(([, c]) => c.read === "open") ? `import { isOpen } from "./open.ts";` : "",
    ...stylesheets(d).map((file) => `import "../../css/${file}";`),
  ]
    .filter(Boolean)
    .join("\n");

  return `// Generated by inert-ui from components/. Do not edit.
${imports}

${constants.join("\n")}

${propsType}

${doc(`${d.summary} Prints ${code(`<${d.element} class="${classes.join(" ")}">`)}.`)}export function ${d.name}(props: ${d.name}Props): JSX.Element {
  ${statements.join("\n  ")}
  return (${returned});
}
`;
}

const ELEMENT_TYPE: Record<string, string> = {
  input: "HTMLInputElement",
  select: "HTMLSelectElement",
  textarea: "HTMLTextAreaElement",
  dialog: "HTMLDialogElement",
  details: "HTMLDetailsElement",
};
const elementType = (element: string): string => ELEMENT_TYPE[element] ?? "HTMLElement";
