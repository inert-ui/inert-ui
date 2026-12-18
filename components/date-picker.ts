import { component } from "./describe.ts";
import * as standards from "./standards.ts";

export default component({
  name: "DatePicker",
  standards: standards.datePicker,
  kind: "native",
  summary:
    "A date input, the same height as an Input. The calendar that opens is the browser's own, so it works with a keyboard, a screen reader and on a phone, and cannot be styled. The value is `YYYY-MM-DD`; `min` and `max` limit it.",
  element: "input",
  class: "in-date-picker",
  css: "date-picker.css",
  builds: { class: "in-input", css: "input.css" },
  attrs: { type: "date" },
  variants: {
    inSize: {
      values: ["xs", "sm", "lg", "xl"],
      doc: "The height: `xs`, `sm`, `lg` or `xl`. Defaults to the height shared by Button, Input and Select.",
    },
  },
  callbacks: {
    onInValueChange: {
      event: "change",
      read: "value",
      doc: "Called with the chosen date, as `YYYY-MM-DD`, or an empty string when it is cleared.",
    },
  },
});
