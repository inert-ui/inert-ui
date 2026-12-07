import { component } from "./describe.ts";
import * as standards from "./standards.ts";

export default component({
  name: "Textarea",
  standards: standards.textarea,
  kind: "enhanced",
  summary: "A multi-line text input. Grows with its content where the browser allows.",
  element: "textarea",
  class: "in-input",
  css: "input.css",
  callbacks: {
    onInValueChange: {
      event: "input",
      read: "value",
      doc: "Called with the value on every keystroke.",
    },
  },
});
