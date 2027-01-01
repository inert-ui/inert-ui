// The Vue 3 template: a description in, the source of one component out.
//
// A Vue component is a render function in a file of TypeScript, compiled to
// plain JavaScript like a React one: nothing in the consumer's project has to
// compile it. It prints the element with its class, maps prefixed props to
// attributes, attaches a handler only when a callback or a `v-model` is
// passed, and wires what it is handed. It holds no state.
//
// What is Vue's own:
//
// - An element comes in a slot. What is written there is a tree of vnodes, so
//   it can be read and given attributes, as React's elements can. The helpers
//   are in generator/runtime/vnodes.ts.
// - A content prop, such as `inTitle`, is text, or a slot of the same name.
// - `v-model` is the state contract in Vue's spelling: it is the value and
//   the callback in one. A control answers `v-model`, a group of radios ticks
//   the one that was picked, and what opens answers `v-model:inOpen`.
// - Only the `in` props are declared. Every native attribute arrives in
//   `attrs` and is spread on the element, so it needs no name here.
//
// One prop needs script: `inOpen`. The effect behind it is in a component of
// its own, generator/runtime/vue-opener.ts, rendered only when the prop is
// passed.
import {
  code,
  dataAttribute,
  type Description,
  headNames,
  headParts,
  headSuffix,
  isVoid,
  stylesheets,
} from "../components/describe.ts";

const READ_TYPE = { value: "string", checked: "boolean", open: "boolean" } as const;

/** Where a callback reads its value: the element itself, or the control inside that changed. */
const READ_FROM = {
  self: "(event.currentTarget as HTMLInputElement)",
  target: "(event.target as HTMLInputElement)",
} as const;

/** What a callback is handed. Whether something is open is asked of the element: a popover has no `open` property. */
const reading = (c: { read: string; from?: "target" }): string =>
  c.read === "open"
    ? "isOpen(event.currentTarget as Element)"
    : `${READ_FROM[c.from ?? "self"]}.${c.read}`;

/** Default attributes that are booleans in HTML. In a description they are written as HTML writes them: `open: ""`. */
const BOOLEAN = new Set(["open"]);

const doc = (text: string, indent = "  "): string => `${indent}/** inert-ui: ${text} */\n`;

const literal = (value: unknown): string => JSON.stringify(value);

const key = (name: string): string => (/^[a-z]\w*$/i.test(name) ? name : literal(name));

/** Vue writes a native event as a prop: `onInput`. */
const handlerName = (event: string): string =>
  `on${event.charAt(0).toUpperCase()}${event.slice(1)}`;

/** `{ a: "1", "aria-x": "2" }` as source. */
const objectSource = (
  attrs: Record<string, string>,
  value: (v: string) => string = literal,
): string =>
  `{ ${Object.entries(attrs)
    .map(([name, v]) => `${key(name)}: ${value(v)}`)
    .join(", ")} }`;

/** The text a content prop takes, where a slot of the same name is the other way in. */
const TEXT = "string | number | undefined";

/** Whether the component prints a radio: one of several that share a name. */
export const isRadio = (d: Description): boolean =>
  d.element === "input" && d.attrs?.type === "radio";

/** A hand-written component that holds nothing, and so names no slots. */
const SLOTLESS: ReadonlySet<string> = new Set(["Calendar"]);

/** Whether the component has slots, and so exports a type that names them. */
export const holdsSlots = (d: Description): boolean =>
  d.composed
    ? !SLOTLESS.has(d.name)
    : !isVoid(d) ||
      !!d.label ||
      Object.keys(d.wires ?? {}).length > 0 ||
      Object.keys(d.parts ?? {}).length > 0 ||
      headParts(d).length > 0;

export function vue(d: Description): string {
  const variants = Object.entries(d.variants ?? {});
  const callbacks = Object.entries(d.callbacks ?? {});
  const wires = Object.entries(d.wires ?? {});
  const parts = Object.entries(d.parts ?? {});
  const adopts = d.adopts ?? [];
  const opens = d.opens;
  const label = d.label;
  const head = headParts(d);
  const hasHead = head.length > 0;

  const classes = d.builds ? `${d.builds.class} ${d.class}` : d.class;
  const wired = wires.length > 0;
  const wrapsControl = parts.length > 0;
  const walksTree = adopts.length > 0 || !!d.namedBy;
  const needsId = wired || walksTree || headNames(d) || !!opens;
  const holdsContent = !isVoid(d);
  const titled = head.find(([, p]) => p.names === "aria-labelledby")?.[0];
  if (d.inner?.length) throw new Error(`${d.name}: inner markup is written by hand in Vue`);

  // ---- v-model: the value and the callback in one.
  // What a callback reads is what `v-model` holds. Something that opens is
  // modelled by the prop that opens it, or by the native `open`.
  const radio = isRadio(d) && callbacks.length === 0;
  const modelled = callbacks.find(([, c]) => c.read !== "open");
  const group = modelled?.[1].from === "target";
  const model = modelled || radio ? "modelValue" : undefined;
  const modelType = modelled?.[1].read === "checked" ? "boolean" : "string | number";
  const openModel = callbacks.some(([, c]) => c.read === "open") ? (opens?.prop ?? "open") : "";
  /** The listener `v-model` passes for what this callback reads. */
  const update = (c: { read: string }): string =>
    literal(`onUpdate:${c.read === "open" ? openModel : "modelValue"}`);

  // ---- Types
  const members = [
    ...variants.map(
      ([prop, v]) =>
        doc(`${v.doc} Sets ${code(dataAttribute(prop))}.`) +
        `  ${prop}?: ${v.values.map(literal).join(" | ")} | undefined;`,
    ),
    ...(opens
      ? [
          doc(`${opens.doc} ${code(`v-model:${opens.prop}`)} keeps a ref in step with it.`) +
            `  ${opens.prop}?: boolean | undefined;`,
        ]
      : []),
    ...callbacks.map(
      ([prop, c]) =>
        doc(c.doc) + `  ${prop}?: ((${c.read}: ${READ_TYPE[c.read]}) => void) | undefined;`,
    ),
    ...(model
      ? [
          doc(
            radio
              ? "What `v-model` holds: the radio is picked while this is its `value`, and picking it writes its `value` back."
              : group
                ? "What `v-model` holds: the value of the radio that is picked. The one with that `value` is ticked."
                : `What ${code("v-model")} holds: the control's ${modelled?.[1].read === "checked" ? "`checked`" : "`value`"}, kept in step both ways.`,
          ) + `  modelValue?: ${radio ? "string | number" : modelType} | undefined;`,
          doc("The listener `v-model` passes. Write `v-model`, not this.") +
            `  "onUpdate:modelValue"?: ((value: ${radio ? "string" : READ_TYPE[modelled?.[1].read ?? "value"]}) => void) | undefined;`,
        ]
      : []),
    ...(openModel
      ? [
          doc(
            `The listener ${code(`v-model:${openModel}`)} passes. Write ${code(`v-model:${openModel}`)}, not this.`,
          ) + `  ${literal(`onUpdate:${openModel}`)}?: ((open: boolean) => void) | undefined;`,
        ]
      : []),
    ...parts.map(
      ([prop, p]) => doc(`${p.doc} A slot of the same name takes markup.`) + `  ${prop}?: ${TEXT};`,
    ),
    ...(label
      ? [doc(`${label.doc} A slot of the same name takes markup.`) + `  ${label.prop}?: ${TEXT};`]
      : []),
    ...head.map(
      ([prop, p]) => doc(`${p.doc} A slot of the same name takes markup.`) + `  ${prop}?: ${TEXT};`,
    ),
  ];
  const native = `type Native = IntrinsicElementAttributes[${literal(d.element)}];\n`;
  const propsType =
    native +
    (members.length
      ? `export interface ${d.name}Props extends Native {\n${members.join("\n")}\n}`
      : `export type ${d.name}Props = Native;`);

  const slot = (name: string, text: string): string => doc(text) + `  ${name}?: () => VNode[];`;
  const slotMembers = [
    ...(wrapsControl
      ? [
          slot(
            "default",
            "The control the field is for: one element, such as an Input or a Select. It is given its id for you.",
          ),
        ]
      : holdsContent
        ? [slot("default", "What it holds.")]
        : []),
    ...wires.map(([prop, w]) =>
      slot(prop, `${w.doc} The first element written in the slot is pointed at the component.`),
    ),
    ...parts.map(([prop, p]) => slot(prop, p.doc)),
    ...(label ? [slot(label.prop, label.doc)] : []),
    ...head.map(([prop, p]) => slot(prop, p.doc)),
  ];
  // A component that holds nothing has no slots to name.
  const slotsType = slotMembers.length
    ? `export interface ${d.name}Slots {\n${slotMembers.join("\n")}\n}`
    : "";

  // The props Vue is told about. Anything else is a native attribute and
  // stays in `attrs`.
  const declared = [
    ...variants.map(([prop]) => prop),
    ...(opens ? [opens.prop] : []),
    ...callbacks.map(([prop]) => prop),
    ...(model ? ["modelValue", "onUpdate:modelValue"] : []),
    ...(openModel ? [`onUpdate:${openModel}`] : []),
    ...parts.map(([prop]) => prop),
    ...(label ? [label.prop] : []),
    ...head.map(([prop]) => prop),
  ];

  // ---- Statements of the render function
  const constants: string[] = [];
  const statements: string[] = [];
  const contents = [
    ...parts.map(([prop]) => prop),
    ...(label ? [label.prop] : []),
    ...head.map(([prop]) => prop),
  ];
  for (const prop of contents)
    statements.push(`const ${prop} = content(slots, props, ${literal(prop)});`);
  if (needsId) {
    statements.push(`const target = typeof attrs.id === "string" ? attrs.id : generatedId;`);
  }
  if (opens) statements.push(`const open = flag(props.${opens.prop});`);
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
      "// The control is the first thing in the slot. It keeps its id or gets one.",
      `const wired = tie(slots.default?.(), generatedId, { ${describing.join(", ")} }, { ${marks.join(", ")} });`,
    );
  }
  if (walksTree) {
    let held = "slots.default?.()";
    if (adopts.length) {
      const rules = adopts.map(
        (a) =>
          `  // ${a.doc}\n  { component: ${a.component}, inside: { element: ${literal(a.inside.element)}, attrs: ${objectSource(a.inside.attrs)} }, attrs: ${objectSource(a.attrs)} },`,
      );
      constants.push(`const ADOPTS: readonly Adoption[] = [\n${rules.join("\n")}\n];`);
      held = `adopt(${held}, ADOPTS)`;
    }
    if (d.namedBy) {
      constants.push(`const NAMED_BY: readonly string[] = ${literal(d.namedBy.elements)};`);
      statements.push(
        `// ${d.namedBy.doc} A name the consumer gave wins.`,
        `const named = attrs["aria-label"] !== undefined || attrs["aria-labelledby"] !== undefined;`,
        ...(titled ? [`// ${titled} names it too, and then nothing inside is looked for.`] : []),
        `const wired = named${titled ? ` || present(${titled})` : ""} ? { content: ${held}, id: undefined } : name(${held}, NAMED_BY, target + "-title");`,
      );
    } else {
      statements.push(`const wired = { content: ${held} };`);
    }
  }

  // ---- The element
  // What needs the element to have an id, whether or not the consumer wrote one.
  const pointedAt = [
    ...wires.map(([prop]) => `slots.${prop}`),
    ...(opens ? ["open !== undefined"] : []),
  ];
  const handlers = [...new Set(callbacks.map(([, c]) => handlerName(c.event)))];
  const attributes = [
    ...Object.entries(d.attrs ?? {}).map(([name, value]) =>
      value === "" && BOOLEAN.has(name) ? `${key(name)}: true` : `${key(name)}: ${literal(value)}`,
    ),
    "...attrs",
    ...(pointedAt.length ? [`id: ${pointedAt.join(" || ")} ? target : attrs.id`] : []),
    ...(d.namedBy
      ? [
          `"aria-labelledby": named ? attrs["aria-labelledby"] : ${titled ? `present(${titled}) ? target + ${literal(headSuffix(titled))} : ` : ""}wired.id`,
        ]
      : []),
    // A head part points the component at itself. An attribute the consumer set wins.
    ...head
      .filter(([, p]) => p.names && !(p.names === "aria-labelledby" && d.namedBy))
      .map(
        ([prop, p]) =>
          `${literal(p.names)}: attrs[${literal(p.names)}] ?? (present(${prop}) ? target + ${literal(headSuffix(prop))} : undefined)`,
      ),
    `class: [${literal(classes)}, attrs.class]`,
    ...variants.map(([prop]) => `${literal(dataAttribute(prop))}: props.${prop}`),
    // `v-model` on a control is its value, or whether it is ticked.
    ...(modelled && !group
      ? [`...(props.modelValue === undefined ? {} : { ${modelled[1].read}: props.modelValue })`]
      : []),
    // On a radio it is the value of the one that is picked.
    ...(radio
      ? [
          `...(props.modelValue === undefined ? {} : { checked: String(props.modelValue) === String(attrs.value) })`,
          `onChange: props["onUpdate:modelValue"] ? after(attrs.onChange, (event: Event) => { props["onUpdate:modelValue"]?.((event.currentTarget as HTMLInputElement).value); }) : attrs.onChange`,
        ]
      : []),
    ...handlers.map((handler) => {
      const mine = callbacks.filter(([, c]) => handlerName(c.event) === handler);
      const passed = mine
        .flatMap(([prop, c]) => [`props.${prop}`, `props[${update(c)}]`])
        .join(" || ");
      const calls = mine
        .map(([prop, c]) => {
          const what = c.read;
          return `const ${what} = ${reading(c)}; props.${prop}?.(${what}); props[${update(c)}]?.(${what});`;
        })
        .join(" ");
      // The consumer's own native handler runs first, and nothing is attached
      // unless a callback or a `v-model` was passed.
      return `${handler}: ${passed} ? after(attrs.${handler}, (event: Event) => { ${calls} }) : attrs.${handler}`;
    }),
  ].join(",\n");

  const partSource = (place: "before" | "after"): string[] =>
    parts
      .filter(([, p]) => p.place === place)
      .map(([prop, p]) => {
        const attrs = [
          `class: ${literal(p.class)}`,
          ...(p.describes ? [`id: wired.id + ${literal(`-${p.describes}`)}`] : []),
          ...Object.entries(p.attrs ?? {}).map(([name, value]) =>
            value === "$id" ? `${key(name)}: wired.id` : `${key(name)}: ${literal(value)}`,
          ),
        ].join(", ");
        return `present(${prop}) ? h(${literal(p.element)}, { ${attrs} }, ${prop}) : undefined`;
      });

  let inside: string[] = holdsContent ? ["slots.default?.()"] : [];
  if (group)
    inside = [
      "props.modelValue === undefined ? slots.default?.() : pick(slots.default?.(), props.modelValue)",
    ];
  if (walksTree) inside = ["wired.content"];
  if (wrapsControl) inside = [...partSource("before"), "wired.content", ...partSource("after")];
  if (d.head) {
    const shown = head.map(([prop]) => `present(${prop})`).join(" || ");
    const pieces = head.map(([prop, p]) => {
      const id = p.names ? `{ id: target + ${literal(headSuffix(prop))} }` : "null";
      return p.element
        ? `present(${prop}) ? h(${literal(p.element)}, ${id}, ${prop}) : undefined`
        : prop;
    });
    const headProps = d.head.class ? `{ class: ${literal(d.head.class)} }` : "null";
    const held = walksTree ? "wired.content" : "slots.default?.()";
    statements.push(`const headed = ${shown};`);
    inside = [
      `headed ? h(${literal(d.head.element)}, ${headProps}, list(${pieces.join(", ")})) : undefined`,
      d.head.body
        ? `headed ? h(${literal(d.head.body.element)}, { class: ${literal(d.head.body.class)} }, ${held}) : ${held}`
        : held,
    ];
    if (d.head.close) {
      inside.push(
        d.head.close.form
          ? `headed ? h("form", { method: "dialog" }, h("button", { class: ${literal(d.head.close.class)}, type: "submit", "aria-label": ${literal(d.head.close.label)} })) : undefined`
          : `headed ? h("button", { class: ${literal(d.head.close.class)}, type: "button", commandfor: target, command: "close", "aria-label": ${literal(d.head.close.label)} }) : undefined`,
      );
    }
  }
  const children =
    inside.length === 0
      ? ""
      : inside.length === 1
        ? `, ${inside[0] ?? ""}`
        : `, list(${inside.join(",\n")})`;
  const element = `h(${literal(d.element)}, {\n${attributes}\n}${children})`;

  const wireSource = (place: "before" | "after"): string[] =>
    wires
      .filter(([, w]) => w.place === place)
      .map(([prop, w]) => {
        const added = objectSource(w.attrs, (v) => (v === "$id" ? "target" : literal(v)));
        return `wire(slots.${prop}?.(), ${added})`;
      });

  // Nothing is rendered for it unless the prop was passed.
  const opener = opens ? ["open === undefined ? undefined : h(Opener, { target, open })"] : [];
  statements.push(`const element = ${element};`);
  let returned =
    wired || opens
      ? `together(${[...wireSource("before"), "element", ...wireSource("after"), ...opener].join(", ")})`
      : "element";
  if (label) {
    const held =
      label.place === "before" ? `list(${label.prop}, element)` : `list(element, ${label.prop})`;
    returned = `present(${label.prop}) ? h("label", { class: ${literal(label.class)} }, ${held}) : element`;
  }

  // ---- Imports
  const values = ["defineComponent", "h", ...(needsId || wrapsControl ? ["useId"] : [])];
  const types = [
    "IntrinsicElementAttributes",
    ...(slotMembers.length ? ["SlotsType"] : []),
    ...(slotMembers.length ? ["VNode"] : []),
  ];
  const helpers = [
    ...(adopts.length ? ["adopt", "type Adoption"] : []),
    ...(callbacks.length || radio ? ["after"] : []),
    ...(contents.length ? ["content"] : []),
    ...(opens ? ["flag"] : []),
    ...(d.namedBy ? ["name"] : []),
    ...(inside.length > 1 || hasHead || label ? ["list"] : []),
    "ours",
    ...(group ? ["pick"] : []),
    ...(contents.length ? ["present"] : []),
    ...(isRadio(d) ? ["radio"] : []),
    ...(wrapsControl ? ["tie"] : []),
    ...(wired || opens ? ["together"] : []),
    ...(wired ? ["wire"] : []),
  ];
  const adopted = [...new Set(adopts.map((a) => a.component))];
  const imports = [
    `import { ${values.join(", ")} } from "vue";`,
    `import type { ${types.join(", ")} } from "vue";`,
    ...adopted.map((name) => `import { ${name} } from "./${name}.ts";`),
    callbacks.some(([, c]) => c.read === "open") ? `import { isOpen } from "./open.ts";` : "",
    `import { ${helpers.join(", ")} } from "./vnodes.ts";`,
    opens ? `import { Opener } from "./vue-opener.ts";` : "",
    ...stylesheets(d).map((file) => `import "../../css/${file}";`),
  ]
    .filter(Boolean)
    .join("\n");

  // A parameter that is not read is not named.
  const usesProps = declared.length > 0;
  const usesSlots = slotMembers.length > 0;

  const marked = (source: string): string =>
    isRadio(d) ? `radio(ours(${source}))` : `ours(${source})`;

  return `// Generated by inert-ui from components/. Do not edit.
${imports}

${constants.join("\n\n")}

${propsType}

${slotsType}

${doc(`${d.summary} Prints ${code(`<${d.element} class="${classes}">`)}.`, "")}export const ${d.name} = /* @__PURE__ */ ${marked(`defineComponent(
  (${usesProps ? "props" : "_props"}: ${d.name}Props, { ${usesSlots ? "attrs, slots" : "attrs"} }) => {
    ${needsId || wrapsControl ? "// An id is not state. It only ties the parts of this component together.\n    const generatedId = useId();" : ""}
    return () => {
      ${statements.join("\n      ")}
      return ${returned};
    };
  },
  { name: ${literal(d.name)}, inheritAttrs: false, props: ${literal(declared)}${usesSlots ? `, slots: Object as SlotsType<${d.name}Slots>` : ""} },
)`)};
`;
}
