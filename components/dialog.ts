import { component, type Description } from "./describe.ts";
import * as standards from "./standards.ts";

// What a modal dialog does for what is put in it. A Drawer does the same.
// The veil behind a modal dialog. A Drawer takes the same.
const inBackdrop = {
  values: ["blur"],
  doc: "What is drawn over the page behind: `blur` blurs it and washes it with the page's background. Defaults to a dark veil.",
} as const;

const wiring = {
  opens: {
    prop: "inOpen",
    doc: "Whether the dialog is open, as a modal. Needs JavaScript: without it the dialog stays closed.",
  },
  callbacks: {
    onInOpenChange: {
      event: "toggle",
      read: "open",
      doc: "Called with `true` when the dialog opens and `false` when it closes, however that happened.",
    },
  },
  wires: {
    inTrigger: {
      place: "before",
      attrs: { commandfor: "$id", command: "show-modal" },
      doc: "The element that opens the dialog, such as a `<Button>`. No `id` or `commandfor` is needed.",
    },
  },
  adopts: [
    {
      component: "Button",
      inside: { element: "form", attrs: { method: "dialog" } },
      attrs: { type: "submit" },
      doc: 'A Button in a `<form method="dialog">` submits that form, which closes the dialog.',
    },
  ],
  namedBy: {
    elements: ["h1", "h2", "h3", "h4", "h5", "h6"],
    doc: "The first heading inside names the dialog.",
  },
  head: {
    element: "header",
    class: "in-dialog-header",
    close: { class: "in-dialog-close", label: "Close" },
    parts: {
      inTitle: {
        element: "h2",
        names: "aria-labelledby",
        doc: "The heading of the dialog. Screen readers announce it as the dialog's name.",
      },
      inDescription: {
        element: "p",
        names: "aria-describedby",
        doc: "A line under the heading that describes the dialog. Screen readers read it after the name.",
      },
    },
  },
} satisfies Partial<Description>;

export default [
  component({
    name: "Dialog",
    standards: standards.dialog,
    kind: "native",
    summary:
      'A modal dialog. The browser moves focus in and back, closes on Esc and makes the page behind inert. A click outside closes it too; `closedby="closerequest"` leaves Esc and the buttons. Give it `inTitle`, and `inDescription` if wanted, and it prints its header with a close button in the top corner, and is named by the title; without them, the first heading inside names it. A Button in a `<form method="dialog">` closes it. Both apply to what you write inside the Dialog; a Button created inside your own component needs `type="submit"`.',
    element: "dialog",
    class: "in-dialog",
    css: "dialog.css",
    attrs: { closedby: "any" },
    variants: { inBackdrop },
    ...wiring,
  }),
  component({
    name: "Drawer",
    standards: standards.dialog,
    kind: "native",
    summary:
      "A Dialog that slides in from an edge of the screen and fills that edge. It is the same modal dialog, so the trigger, the closing form, `inTitle` and `inDescription`, the name from the heading and the three Dialog parts all work in it.",
    element: "dialog",
    class: "in-drawer",
    css: "drawer.css",
    builds: { class: "in-dialog", css: "dialog.css" },
    attrs: { closedby: "any" },
    variants: {
      inSide: {
        values: ["start", "bottom"],
        doc: "The edge of the screen the drawer slides in from: `start` or `bottom`. Defaults to the end edge, the right in English.",
      },
      inBackdrop,
    },
    ...wiring,
  }),
  component({
    name: "DialogHeader",
    kind: "native",
    summary: "The top of a Dialog: a heading, and optionally a line under it.",
    element: "header",
    class: "in-dialog-header",
    css: "dialog.css",
  }),
  component({
    name: "DialogBody",
    kind: "native",
    summary: "The middle of a Dialog. Scrolls when the content is taller than the screen.",
    element: "div",
    class: "in-dialog-body",
    css: "dialog.css",
  }),
  component({
    name: "DialogFooter",
    kind: "native",
    summary: "The bottom of a Dialog. Aligns its buttons to the end.",
    element: "footer",
    class: "in-dialog-footer",
    css: "dialog.css",
  }),
];
