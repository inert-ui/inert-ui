// The React template: a description in, the source of one component out.
//
// A generated component prints the element with its class, maps prefixed props
// to attributes, attaches a handler only when a callback is passed, and wires
// the elements it is handed. It holds no state, so it is valid as a Server
// Component and the file carries no "use client".
//
// One prop needs script: `inOpen`. The effect behind it is in a client
// component of its own, generator/runtime/Opener.ts, which the component
// renders only when the prop is passed. The callback that reports open and
// closed goes there too: React does not listen for `toggle` on a dialog it
// took over from the server, so a handler on the element would not be called.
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

/** React calls the native `input` event `onChange`, and warns about a `value` without one. */
const REACT_EVENT: Record<string, string> = { input: "change" };

function handlerName(native: string): string {
  const event = REACT_EVENT[native] ?? native;
  return `on${event.charAt(0).toUpperCase()}${event.slice(1)}`;
}

const READ_TYPE = { value: "string", checked: "boolean", open: "boolean" } as const;

/** Where a callback reads its value: the element itself, or the control inside that changed. */
const READ_FROM = {
  self: "event.currentTarget",
  target: "(event.target as HTMLInputElement)",
} as const;

/** Said on the props the Opener serves, where an editor shows it. A Server Component that passes one gets an error. */
const NEEDS_CLIENT =
  "Pass it from a client component: without the prop, the component stays a Server Component.";

/** Default attributes that React knows as booleans. In a description they are written as HTML writes them: `open: ""`. */
const BOOLEAN = new Set(["open"]);

/** HTML attribute names that JSX spells differently. */
const JSX_NAME: Record<string, string> = {
  for: "htmlFor",
  class: "className",
  maxlength: "maxLength",
  inputmode: "inputMode",
  autocomplete: "autoComplete",
  tabindex: "tabIndex",
};
const jsxName = (name: string): string => JSX_NAME[name] ?? name;

const doc = (text: string, indent = ""): string => `${indent}/** inert-ui: ${text} */\n`;

const literal = (value: unknown): string => JSON.stringify(value);

/** `{ a: "1", "aria-x": "2" }` as source. */
const objectSource = (
  attrs: Record<string, string>,
  value: (v: string) => string = literal,
): string =>
  `{ ${Object.entries(attrs)
    .map(([name, v]) => `${/^[a-z]\w*$/i.test(name) ? name : literal(name)}: ${value(v)}`)
    .join(", ")} }`;

const innerHtml = (nodes: readonly Inner[]): string =>
  nodes
    .map(({ element, children }) => `<${element}>${innerHtml(children ?? [])}</${element}>`)
    .join("");

/**
 * Fixed markup inside a component. What an element of it holds is printed as
 * HTML, not as React elements, because the browser writes into it: a select
 * fills its <selectedcontent> with a copy of the chosen option before React
 * arrives, and React would call that a hydration mismatch and render the
 * whole page again. Printed as HTML, it is the browser's to keep.
 */
function innerJsx(nodes: readonly Inner[]): string {
  return nodes
    .map(({ element, children }) =>
      children?.length
        ? `<${element} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: ${literal(innerHtml(children))} }} />`
        : `<${element} />`,
    )
    .join("");
}

export function react(d: Description): string {
  const variants = Object.entries(d.variants ?? {});
  const opens = d.opens;
  const everyCallback = Object.entries(d.callbacks ?? {});
  // What the Opener listens for itself, in place of a handler on the element.
  const heard = opens ? everyCallback.filter(([, c]) => c.read === "open") : [];
  if (heard.length > 1) throw new Error(`${d.name}: one callback can report open and closed`);
  const callbacks = everyCallback.filter((callback) => !heard.includes(callback));
  const wires = Object.entries(d.wires ?? {});
  const parts = Object.entries(d.parts ?? {});
  const adopts = d.adopts ?? [];
  const handlers = [...new Set(callbacks.map(([, c]) => handlerName(c.event)))];

  const classes = d.builds ? `${d.builds.class} ${d.class}` : d.class;
  const hasInner = !!d.inner?.length;
  const wired = wires.length > 0;
  const wrapsControl = parts.length > 0;
  const walksTree = adopts.length > 0 || !!d.namedBy;
  const label = d.label;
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
    ...(opens
      ? [doc(`${opens.doc} ${NEEDS_CLIENT}`, "  ") + `  ${opens.prop}?: boolean | undefined;`]
      : []),
    ...everyCallback.map(
      ([prop, c]) =>
        doc(heard.some(([name]) => name === prop) ? `${c.doc} ${NEEDS_CLIENT}` : c.doc, "  ") +
        `  ${prop}?: ((${c.read}: ${READ_TYPE[c.read]}) => void) | undefined;`,
    ),
    ...wires.map(([prop, w]) => doc(w.doc, "  ") + `  ${prop}?: AnyElement | undefined;`),
    ...parts.map(([prop, p]) => doc(p.doc, "  ") + `  ${prop}?: ReactNode;`),
    ...(label ? [doc(label.doc, "  ") + `  ${label.prop}?: ReactNode;`] : []),
    ...head.map(([prop, p]) => doc(p.doc, "  ") + `  ${prop}?: ReactNode;`),
    ...(wrapsControl
      ? [
          doc("The control the field is for: one element, such as an Input or a Select.", "  ") +
            `  children: AnyElement;`,
        ]
      : []),
  ];
  const native = `ComponentProps<"${d.element}">`;
  const base = wrapsControl ? `Omit<${native}, "children">` : native;
  const propsType = members.length
    ? `export interface ${d.name}Props extends ${base} {\n${members.join("\n")}\n}`
    : `export type ${d.name}Props = ${base};`;

  // ---- What the function takes apart
  const destructured = [
    ...variants.map(([prop]) => prop),
    ...(opens ? [opens.prop] : []),
    ...everyCallback.map(([prop]) => prop),
    ...handlers,
    ...wires.map(([prop]) => prop),
    ...parts.map(([prop]) => prop),
    ...(label ? [label.prop] : []),
    ...head.map(([prop]) => prop),
    ...(needsId ? ["id"] : []),
    "className",
    ...(hasInner || wrapsControl || walksTree || hasHead ? ["children"] : []),
    "...rest",
  ];

  // ---- Statements before the return
  const statements: string[] = [];
  if (needsId) {
    statements.push(
      "// An id is not state: this stays a Server Component.",
      "const generatedId = useId();",
      "const target = id ?? generatedId;",
    );
  }
  const constants: string[] = [];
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
      "// An id is not state: this stays a Server Component.",
      "const generatedId = useId();",
      "// The control is the one child. It keeps its id or gets one.",
      `const wired = tie(children, generatedId, { ${describing.join(", ")} }, { ${marks.join(", ")} });`,
    );
  }
  if (walksTree) {
    let content = "children";
    if (adopts.length) {
      const rules = adopts.map(
        (a) =>
          `  // ${a.doc}\n  { component: ${a.component}, inside: { element: ${literal(a.inside.element)}, attrs: ${objectSource(a.inside.attrs)} }, attrs: ${objectSource(a.attrs)} },`,
      );
      constants.push(`const ADOPTS: readonly Adoption[] = [\n${rules.join("\n")}\n];`);
      content = "adopt(children, ADOPTS)";
    }
    if (d.namedBy) {
      constants.push(`const NAMED_BY: readonly string[] = ${literal(d.namedBy.elements)};`);
      statements.push(
        `// ${d.namedBy.doc} A name the consumer gave wins.`,
        `const named = rest["aria-label"] !== undefined || rest["aria-labelledby"] !== undefined;`,
        ...(titled
          ? [
              `// ${literal(titled).slice(1, -1)} names it too, and then nothing inside is looked for.`,
            ]
          : []),
        `const wired = named${titled ? ` || present(${titled})` : ""} ? { content: ${content}, id: undefined } : name(${content}, NAMED_BY, target + "-title");`,
      );
    } else {
      statements.push(`const wired = { content: ${content} };`);
    }
  }

  // ---- The element
  // What needs the element to have an id, whether or not the consumer wrote one.
  const follows = opens ? [`${opens.prop} !== undefined`, ...heard.map(([prop]) => prop)] : [];
  const pointedAt = [...wires.map(([prop]) => prop), ...follows];
  const attributes = [
    ...Object.entries(d.attrs ?? {}).map(([name, value]) =>
      // React drops a boolean attribute it knows when it is given an empty string.
      value === "" && BOOLEAN.has(name)
        ? name
        : NUMERIC.has(name)
          ? `${jsxName(name)}={${value}}`
          : `${jsxName(name)}=${literal(value)}`,
    ),
    "{...rest}",
    ...(pointedAt.length ? [`id={${pointedAt.join(" || ")} ? target : id}`] : []),
    ...(needsId && !pointedAt.length ? ["id={id}"] : []),
    ...(d.namedBy
      ? [
          `aria-labelledby={named ? rest["aria-labelledby"] : ${titled ? `present(${titled}) ? target + ${literal(headSuffix(titled))} : ` : ""}wired.id}`,
        ]
      : []),
    // A head part points the component at itself. An attribute the consumer set wins.
    ...head
      .filter(([, p]) => p.names && !(p.names === "aria-labelledby" && d.namedBy))
      .map(
        ([prop, p]) =>
          `${p.names ?? ""}={rest[${literal(p.names)}] ?? (present(${prop}) ? target + ${literal(headSuffix(prop))} : undefined)}`,
      ),
    `className={className ? ${literal(`${classes} `)} + className : ${literal(classes)}}`,
    ...variants.map(([prop]) => `${dataAttribute(prop)}={${prop}}`),
    ...handlers.map((handler) => {
      const mine = callbacks.filter(([, c]) => handlerName(c.event) === handler);
      const passed = mine.map(([prop]) => prop).join(" || ");
      const call = mine.length === 1 ? "(" : "?.(";
      const calls = mine
        .map(([prop, c]) => `${prop}${call}${READ_FROM[c.from ?? "self"]}.${c.read});`)
        .join(" ");
      // The consumer's own native handler runs first, and nothing is attached
      // unless a callback was passed.
      return `${handler}={${passed} ? (event) => { ${handler}?.(event); ${calls} } : ${handler}}`;
    }),
  ].join("\n");

  const partJsx = (place: "before" | "after"): string =>
    parts
      .filter(([, p]) => p.place === place)
      .map(([prop, p]) => {
        const attrs = [
          `className=${literal(p.class)}`,
          ...(p.describes ? [`id={wired.id + ${literal(`-${p.describes}`)}}`] : []),
          ...Object.entries(p.attrs ?? {}).map(([name, value]) =>
            value === "$id" ? `${jsxName(name)}={wired.id}` : `${jsxName(name)}=${literal(value)}`,
          ),
        ].join(" ");
        return `{present(${prop}) ? <${p.element} ${attrs}>{${prop}}</${p.element}> : null}`;
      })
      .join("\n");

  let inside = "";
  if (hasInner && d.inner) inside = `${innerJsx(d.inner)}{children}`;
  if (walksTree) inside = "{wired.content}";
  if (wrapsControl) inside = `${partJsx("before")}\n{wired.content}\n${partJsx("after")}`;
  if (d.head) {
    const shown = head.map(([prop]) => `present(${prop})`).join(" || ");
    const pieces = head
      .map(([prop, p]) => {
        const id = p.names ? ` id={target + ${literal(headSuffix(prop))}}` : "";
        return p.element
          ? `{present(${prop}) ? <${p.element}${id}>{${prop}}</${p.element}> : null}`
          : `{${prop}}`;
      })
      .join("");
    const headClass = d.head.class ? ` className=${literal(d.head.class)}` : "";
    const content = walksTree ? "wired.content" : "children";
    const body = d.head.body
      ? `{${shown} ? <${d.head.body.element} className=${literal(d.head.body.class)}>{${content}}</${d.head.body.element}> : ${content}}`
      : `{${content}}`;
    inside = `{${shown} ? <${d.head.element}${headClass}>${pieces}</${d.head.element}> : null}${body}`;
    if (d.head.close) {
      inside += d.head.close.form
        ? `{${shown} ? <form method="dialog"><button className=${literal(d.head.close.class)} type="submit" aria-label=${literal(d.head.close.label)} /></form> : null}`
        : `{${shown} ? <button className=${literal(d.head.close.class)} type="button" commandfor={target} command="close" aria-label=${literal(d.head.close.label)} /> : null}`;
    }
  }
  const element = inside
    ? `<${d.element} ${attributes}>${inside}</${d.element}>`
    : `<${d.element} ${attributes} />`;

  const wireJsx = (place: "before" | "after"): string =>
    wires
      .filter(([, w]) => w.place === place)
      .map(([prop, w]) => {
        const added = objectSource(w.attrs, (v) => (v === "$id" ? "target" : literal(v)));
        return `{${prop} ? cloneElement(${prop}, ${added}) : null}`;
      })
      .join("\n");

  // Nothing is rendered for it unless one of its props was passed.
  const opener = opens
    ? `{${follows.join(" || ")} ? <Opener target={target} open={${opens.prop}}${heard.map(([prop]) => ` onChange={${prop}}`).join("")} /> : null}`
    : "";
  let returned =
    wired || opens ? `<>${wireJsx("before")}${element}${wireJsx("after")}${opener}</>` : element;
  if (label) {
    statements.push(`const control = (${returned});`);
    const text = `{${label.prop}}`;
    const held = label.place === "before" ? `${text}{control}` : `{control}${text}`;
    returned = `present(${label.prop}) ? <label className=${literal(label.class)}>${held}</label> : control`;
  }

  // ---- Imports
  const values = [
    ...(wired ? ["cloneElement"] : []),
    ...(needsId || wrapsControl ? ["useId"] : []),
  ];
  const types = [
    "ComponentProps",
    "ReactElement",
    ...(wrapsControl || label || hasHead ? ["ReactNode"] : []),
  ];
  const helpers = [
    ...(adopts.length ? ["adopt", "type Adoption"] : []),
    ...(d.namedBy ? ["name"] : []),
    ...(wrapsControl || label || hasHead ? ["present"] : []),
    ...(wrapsControl ? ["tie"] : []),
    ...(wired || wrapsControl ? ["type AnyElement"] : []),
  ];
  const adopted = [...new Set(adopts.map((a) => a.component))];
  const imports = [
    values.length ? `import { ${values.join(", ")} } from "react";` : "",
    `import type { ${types.join(", ")} } from "react";`,
    ...adopted.map((name) => `import { ${name} } from "./${name}.tsx";`),
    helpers.length ? `import { ${helpers.join(", ")} } from "./elements.ts";` : "",
    opens ? `import { Opener } from "./Opener.ts";` : "",
    ...stylesheets(d).map((file) => `import "../../css/${file}";`),
  ]
    .filter(Boolean)
    .join("\n");

  return `// Generated by inert-ui from components/. Do not edit.
${imports}

${constants.join("\n\n")}

${propsType}

${doc(`${d.summary} Prints ${code(`<${d.element} class="${classes}">`)}.`)}export function ${d.name}({ ${destructured.join(", ")} }: ${d.name}Props): ReactElement {
  ${statements.join("\n  ")}
  return (${returned});
}
`;
}
