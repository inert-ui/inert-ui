import { component } from "./describe.ts";
import * as standards from "./standards.ts";

export default [
  component({
    name: "Details",
    standards: standards.details,
    kind: "enhanced",
    summary:
      "A disclosure: a `<summary>` that shows and hides the rest. Several with the same `name` open one at a time. Animates where the browser allows.",
    element: "details",
    class: "in-details",
    css: "details.css",
    callbacks: {
      onInOpenChange: {
        event: "toggle",
        read: "open",
        doc: "Called with `true` when it opens and `false` when it closes. To open it from code, set the native `open`.",
      },
    },
    head: {
      element: "summary",
      parts: {
        inSummary: {
          doc: "The line that is always shown and opens the rest. Without it, write the `<summary>` and a DetailsContent yourself.",
        },
      },
      body: { element: "div", class: "in-details-content" },
    },
  }),
  component({
    name: "DetailsContent",
    kind: "native",
    summary: "What a Details shows when it is open.",
    element: "div",
    class: "in-details-content",
    css: "details.css",
  }),
  component({
    name: "Accordion",
    standards: standards.accordion,
    kind: "native",
    summary:
      "A stack of Details with a line between them. Give it the questions in `inItems`, or write the Details inside it.",
    element: "div",
    class: "in-accordion",
    css: "accordion.css",
    // Written by hand: with `inItems` it prints its Details itself.
    composed: {
      props: {
        inItems:
          "The questions, in place of children, each as `{ summary, content }`. Any other key, such as `open`, is an attribute of that question's `<details>`.",
        inExclusive: "Whether only one question can be open at a time. Works with `inItems`.",
      },
    },
  }),
];
