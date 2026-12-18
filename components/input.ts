import { component } from "./describe.ts";
import * as standards from "./standards.ts";

export default component({
  name: "Input",
  standards: standards.input,
  kind: "native",
  summary: "A one-line text input, the same height as a Button and a Select.",
  element: "input",
  class: "in-input",
  css: "input.css",
  variants: {
    inSize: {
      values: ["xs", "sm", "lg", "xl"],
      doc: "The height: `xs`, `sm`, `lg` or `xl`. Defaults to the height shared by Button, Input and Select.",
    },
  },
  callbacks: {
    onInValueChange: {
      event: "input",
      read: "value",
      doc: "Called with the value on every keystroke.",
    },
  },
});
