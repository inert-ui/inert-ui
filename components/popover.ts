import { component, type Wire } from "./describe.ts";
import * as standards from "./standards.ts";

/** The trigger of a Popover or a Menu: `what` names it in its doc comment. */
const trigger = (what: string): Wire => ({
  place: "before",
  attrs: { commandfor: "$id", command: "toggle-popover" },
  doc: `The element that opens and closes the ${what}, such as a \`<Button>\`. The ${what} opens next to it.`,
});

/** What a Popover or a Menu takes to be opened from code, and to say when it opens and closes. */
const state = (what: string) =>
  ({
    opens: {
      prop: "inOpen",
      doc: `Whether the ${what} is open. Needs JavaScript: without it the ${what} opens from its trigger only.`,
    },
    callbacks: {
      onInOpenChange: {
        event: "toggle",
        read: "open",
        doc: `Called with \`true\` when the ${what} opens and \`false\` when it closes, however that happened.`,
      },
    },
  }) as const;

export default [
  component({
    name: "Popover",
    standards: standards.popover,
    kind: "enhanced",
    summary:
      "A surface that opens next to its trigger and closes on Esc or a click outside. Holds anything. Where the browser cannot anchor it, it opens in place.",
    element: "div",
    class: "in-popover",
    css: "popover.css",
    attrs: { popover: "" },
    wires: { inTrigger: trigger("popover") },
    ...state("popover"),
  }),
  component({
    name: "Menu",
    standards: standards.menu,
    kind: "enhanced",
    summary:
      "A Popover that is a list of actions. Fill it with MenuItem and MenuLink. They are reached with Tab: it takes no menu role, because the browser gives one no arrow keys without script.",
    element: "div",
    class: "in-menu",
    css: "menu.css",
    builds: { class: "in-popover", css: "popover.css" },
    attrs: { popover: "" },
    wires: { inTrigger: trigger("menu") },
    ...state("menu"),
  }),
  component({
    name: "MenuItem",
    standards: standards.menuItem,
    kind: "native",
    summary:
      'An action in a Menu. A button. Give it `action`, a URL or a server action, and pressing it sends a form there, by `post` unless `method` says otherwise; `name` and `value` go with it. Or give it `type="submit"` and `form` to submit a form elsewhere.',
    element: "button",
    class: "in-menu-item",
    css: "menu.css",
    attrs: { type: "button" },
    prints:
      '`<button class="in-menu-item" type="button">`. With `action`: `<form>` around `<button class="in-menu-item" type="submit">`',
    variants: {
      inVariant: {
        values: ["danger"],
        doc: "The look of the item: `danger` for a destructive action, such as Delete.",
      },
    },
    // Written by hand: with `action` it prints a form around its button.
    composed: { props: {} },
  }),
  component({
    name: "MenuLink",
    standards: standards.menuLink,
    kind: "native",
    summary: "A link in a Menu.",
    element: "a",
    class: "in-menu-item",
    css: "menu.css",
  }),
  component({
    name: "Separator",
    standards: standards.separator,
    kind: "native",
    summary: "A hairline between groups.",
    element: "hr",
    class: "in-separator",
    css: "separator.css",
  }),
];
