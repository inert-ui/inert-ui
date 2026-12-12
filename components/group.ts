import { component } from "./describe.ts";
import * as standards from "./standards.ts";

export default [
  component({
    name: "ButtonGroup",
    standards: standards.group,
    kind: "native",
    summary:
      "Buttons that belong together, joined into one: shared borders, and only the outer corners round. Holds Buttons and Toggles. Name it with `aria-label`.",
    element: "div",
    class: "in-button-group",
    css: "button-group.css",
    attrs: { role: "group" },
  }),
  component({
    name: "InputGroup",
    standards: standards.group,
    kind: "native",
    summary:
      "An Input with something joined to either end: an InputGroupText such as `https://` or `kg`, or a Button. The input takes the room that is left.",
    element: "div",
    class: "in-input-group",
    css: "input-group.css",
  }),
  component({
    name: "InputGroupText",
    kind: "native",
    summary: "Text at the start or the end of an InputGroup that is not typed: a unit, a currency.",
    element: "span",
    class: "in-input-group-text",
    css: "input-group.css",
  }),
];
