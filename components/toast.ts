import { component } from "./describe.ts";
import * as standards from "./standards.ts";

export default [
  component({
    name: "Toaster",
    standards: standards.group,
    kind: "native",
    summary:
      'The corner of the screen that Toasts stack in, over the page. Put it once, last in `<body>` and outside any layout wrapper, and print the Toasts inside it. Where toasts are added to a page that is already open, give it `role="status"` so they are read out.',
    element: "div",
    class: "in-toaster",
    css: "toast.css",
    attrs: { role: "region", "aria-label": "Notifications" },
    variants: {
      inSide: {
        values: ["top"],
        doc: "The edge of the screen the toasts sit against: `top`. Defaults to the bottom. Either way they are at the end side, the right in English.",
      },
    },
  }),
  component({
    name: "Toast",
    standards: standards.toast,
    kind: "composed",
    summary:
      "A short message over the page, such as the result of what was just done. The server prints it open, as a dialog that is not modal, and its button closes it with no script. Give it `inTitle` and it prints the title and the close button; what you write inside goes under the title.",
    element: "dialog",
    class: "in-toast",
    css: "toast.css",
    attrs: { open: "" },
    variants: {
      inVariant: {
        values: ["info", "danger", "success", "warning"],
        doc: "The tone of the toast: `info`, `danger`, `success` or `warning`. It draws a small mark before the text. Defaults to a plain surface.",
      },
      inDismiss: {
        values: ["auto"],
        doc: "Whether the toast leaves by itself: `auto` fades it out after `--in-toast-life`, six seconds by default, and waits while it is hovered or holds focus. Defaults to staying until it is closed.",
      },
    },
    callbacks: {
      onInOpenChange: {
        event: "close",
        read: "open",
        doc: "Called with `false` when the toast is closed by its button.",
      },
    },
    head: {
      element: "strong",
      class: "in-toast-title",
      close: { class: "in-toast-close", label: "Dismiss", form: true },
      parts: {
        inTitle: { doc: "The message, in bold. A line or two under it can be written inside." },
      },
    },
  }),
];
