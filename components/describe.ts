// The description of a component: the single source every framework version is
// generated from. A description is data. It holds no behaviour.

/**
 * - native: one HTML element, styled.
 * - enhanced: native, plus something newer where the browser has it.
 * - composed: built from standard parts in a way HTML does not name.
 */
export type Kind = "native" | "enhanced" | "composed";

/** What a callback hands back, read from the element when the event fires. */
export type Reader = "value" | "checked" | "open";

export interface Variant {
  /** Allowed values. Each becomes a string literal in the prop's type. */
  values: readonly string[];
  /**
   * The prop is a count: a whole number, 1 or more, written as text. The
   * stylesheet then reads the attribute as a number, and `values` are the
   * counts that have a selector of their own, for a browser that cannot.
   * The type cannot say "1 or more": it takes `"0"` and `"-2"` too, and the
   * stylesheet has to treat those as no count.
   */
  whole?: true;
  doc: string;
}

export interface Callback {
  /**
   * The native event to listen for: "input" for what is typed, "change" for
   * what is chosen. A template turns it into its framework's name for it.
   */
  event: string;
  read: Reader;
  /**
   * Where the value is read. Without it, from the component's own element.
   * "target" reads the control inside that changed, for a component that is a
   * group of controls and hears their event as it bubbles: Tabs, Segmented.
   */
  from?: "target";
  doc: string;
}

export interface Wire {
  /** Where the wired element is printed, relative to the component's own. */
  place: "before" | "after";
  /** Attributes written on the wired element. "$id" stands for the component's id. */
  attrs: Record<string, string>;
  doc: string;
}

/** Fixed markup a component always prints before its children. */
export interface Inner {
  element: string;
  children?: readonly Inner[];
}

/** Content the component takes as a prop and prints as an element of its own. */
export interface Part {
  element: string;
  class: `in-${string}`;
  /** Before or after the control. */
  place: "before" | "after";
  /** Attributes on the part. "$id" stands for the control's id. */
  attrs?: Record<string, string>;
  /**
   * Gives the part the id `<control id>-<this>` and adds that id to the
   * control's `aria-describedby`.
   */
  describes?: string;
  /** Attributes the control carries while this part is present. */
  marks?: Record<string, string>;
  doc: string;
}

/**
 * Text that labels a control by wrapping it: with the prop, the control and the
 * text are printed inside `<label class>`. Without it, the control alone.
 */
export interface Label {
  prop: `in${string}`;
  class: `in-${string}`;
  /** The stylesheet of the label, which the component loads too. */
  css: `${string}.css`;
  /**
   * Where the text is printed. Without it, after the control, as beside a
   * checkbox. "before" is for a control the text reads over: a Meter.
   */
  place?: "before";
  doc: string;
}

/** One piece of content in a head. */
export interface HeadPart {
  /** The element it is printed in. Without one, it is printed straight into the head. */
  element?: string;
  /**
   * The component points this attribute at the part: the part gets the id
   * `<component id>-<prop without "in", lower case>`. An attribute the
   * consumer set wins.
   */
  names?: "aria-labelledby" | "aria-describedby";
  doc: string;
}

/**
 * Markup the component prints first, built from content props, so the consumer
 * does not write it. It is printed when any of its props is given; each part
 * only when its own prop is.
 */
export interface Head {
  element: string;
  class?: `in-${string}`;
  parts: Record<`in${string}`, HeadPart>;
  /** While the head is printed, the children go inside this element. */
  body?: { element: string; class: `in-${string}` };
  /**
   * While the head is printed, a button that closes the component is printed
   * last, after the children. Last, so that it is not what takes focus when a
   * dialog opens; the stylesheet puts it in the top corner.
   */
  close?: {
    class: `in-${string}`;
    label: string;
    /**
     * The button closes the component by submitting a `<form method="dialog">`
     * printed around it, in place of pointing at the component by id. For a
     * component that needs no id otherwise: a Toast.
     */
    form?: boolean;
  };
}

/**
 * A prop that asks for the component to be open or closed from code. It is the
 * one thing a component does that needs script: when the prop changes, the
 * element's own method is called: `showModal()` and `close()` on a dialog,
 * `showPopover()` and `hidePopover()` on a popover. Without the prop nothing is added, and
 * without script nothing happens. The browser still owns the state: a person
 * can close what the prop opened.
 */
export interface Opens {
  prop: `in${string}`;
  doc: string;
}

/** A default one of our components gets when it is placed inside this one. */
export interface Adoption {
  /** The component that is adopted, by name. */
  component: string;
  /** Only where it sits inside this element. */
  inside: { element: string; attrs: Record<string, string> };
  /** Applied only where the consumer set none of them. */
  attrs: Record<string, string>;
  doc: string;
}

/**
 * A standard or guide a component's docs page links to, and how the component
 * stands to it. HTML is the WHATWG's; ARIA, its practices guide and CSS are
 * the W3C's; MDN is for reading.
 */
export interface Standard {
  url: `https://${string}`;
  /** The link's text, as the page shows it. */
  title: string;
  /**
   * - spec: the specification of what it prints.
   * - reference: a page that explains that, such as MDN.
   * - follows: a pattern it follows, such as one of the ARIA practices.
   * - differs: a pattern it does not follow on purpose. Say why.
   */
  relation: "spec" | "reference" | "follows" | "differs";
  /** Why it differs, in one sentence. Only with "differs", and always with it. */
  why?: string;
}

/** The sites a standard may link to. */
export const STANDARD_HOSTS: readonly string[] = [
  "html.spec.whatwg.org",
  "www.w3.org",
  "developer.mozilla.org",
];

export interface Description {
  /** PascalCase. The export's name in every framework. */
  name: string;
  kind: Kind;
  /** One sentence for doc comments, the cheatsheet and the docs. */
  summary: string;
  /** The element to print. */
  element: keyof HTMLElementTagNameMap;
  /** Its class. */
  class: `in-${string}`;
  /** The stylesheet the component imports, relative to css/. */
  css: `${string}.css`;
  /** Another component this one is built on: it carries that class and loads that stylesheet too. */
  builds?: { class: `in-${string}`; css: `${string}.css` };
  /** Default attributes. The consumer's own override them. */
  attrs?: Record<string, string>;
  /** Prefixed prop to allowed values. `inVariant` renders `data-variant`. */
  variants?: Record<`in${string}`, Variant>;
  /** Prefixed callbacks. Each is attached only when it is passed. */
  callbacks?: Record<`onIn${string}`, Callback>;
  /** Elements the component takes as a prop and points at itself. */
  wires?: Record<`in${string}`, Wire>;
  /** A prop that opens and closes the component from code. A `<dialog>` and a popover have one. */
  opens?: Opens;
  inner?: readonly Inner[];
  /**
   * The component wraps one control, its only child, and prints these parts
   * around it. It gives the control an id and ties each part to it.
   */
  parts?: Record<`in${string}`, Part>;
  /** Defaults for our components placed inside this one. */
  adopts?: readonly Adoption[];
  /** Text that labels the control by wrapping it in a label. */
  label?: Label;
  /** Markup printed first from content props, and where the children go then. */
  head?: Head;
  /**
   * The first of these elements inside names the component for assistive
   * technology: it gets an id and the component gets `aria-labelledby`,
   * unless the consumer named it already.
   */
  namedBy?: { elements: readonly string[]; doc: string };
  /**
   * The component is not generated from this description: its source is
   * written by hand, once per framework, in generator/composed/, and held to
   * its fixture in html/ like the rest. That is for a component with no single
   * element to describe: one built from other components of ours in a fixed
   * layout, or one that prints different markup depending on a prop.
   * This is what the cheatsheet and the docs say about its own props.
   */
  composed?: { props: Record<`in${string}` | `onIn${string}`, string> };
  /** What the cheatsheet says it prints, where one element and one class do not say it. */
  prints?: string;
  /**
   * What its docs page links to: the spec of what it prints first, then a
   * pattern it follows or differs from. A part of another component, such as
   * a DialogBody, has none of its own.
   */
  standards?: readonly Standard[];
}

/** Text marked as code, as Markdown and doc comments write it. */
export const code = (text: string): string => "`" + text + "`";

export const component = (description: Description): Description => description;

/** `inVariant` renders `data-variant`; `inLabelSide` would render `data-label-side`. */
export function dataAttribute(prop: string): string {
  const name = prop.slice(2);
  return `data-${name.replace(/[A-Z]/g, (c, i: number) => (i ? "-" : "") + c.toLowerCase())}`;
}

/**
 * The type of a variant's prop, as TypeScript writes it: one of its values,
 * or for a count any whole number as text. `"8"` is one and `"2.5"` is not.
 */
export const variantType = (variant: Variant): string =>
  variant.whole ? "`${bigint}`" : variant.values.map((value) => JSON.stringify(value)).join(" | ");

/** What a variant's prop takes, as the docs say it. */
export const variantValues = (variant: Variant): string =>
  variant.whole
    ? `a whole number, 1 or more, as text: ${code('"3"')}`
    : variant.values.map((value) => code(`"${value}"`)).join(", ");

/**
 * Default attributes whose value is a number. A description writes every
 * value as HTML does, as text; a framework that types these as numbers is
 * given a number.
 */
export const NUMERIC: ReadonlySet<string> = new Set(["maxlength", "tabindex"]);

const VOID = new Set(["input", "img", "hr", "br"]);
export const isVoid = (description: Description): boolean => VOID.has(description.element);

/**
 * Elements a `<label>` may wrap that hold nothing of their own to show: the
 * empty ones, and the two that only hold text for a browser that cannot draw them.
 */
const BARS = new Set(["meter", "progress"]);
export const takesLabel = (description: Description): boolean =>
  isVoid(description) || BARS.has(description.element);

/**
 * Every stylesheet a component needs, in the order it imports them. The
 * tokens and the base rules come first: a component is useless without the
 * variables it reads, and one import line has to be enough. A bundler loads
 * a file once however many components ask for it.
 */
export function stylesheets(description: Description): string[] {
  const own = description.builds ? [description.builds.css, description.css] : [description.css];
  const label = description.label ? [description.label.css] : [];
  return ["tokens.css", "base.css", ...own, ...label];
}

/** The props of a head, in order. */
export const headParts = (description: Description): [`in${string}`, HeadPart][] =>
  Object.entries(description.head?.parts ?? {}) as [`in${string}`, HeadPart][];

/** `inTitle` names the id `<id>-title`. */
export const headSuffix = (prop: string): string => `-${prop.slice(2).toLowerCase()}`;

/** Whether the component needs an id of its own to point at a part of its head. */
export const headNames = (description: Description): boolean =>
  headParts(description).some(([, part]) => part.names);
