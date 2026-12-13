import { component, type Part } from "./describe.ts";
import * as standards from "./standards.ts";

/** A button of a NumberField: `command` is what it asks of the input. */
const step = (place: Part["place"], command: string, doc: string): Part => ({
  element: "button",
  class: "in-number-field-step",
  place,
  attrs: { type: "button", command, commandfor: "$id" },
  doc,
});

// Form controls with a look of their own.
export default [
  component({
    name: "FileInput",
    standards: standards.fileInput,
    kind: "native",
    summary:
      "The native file input, with the box of an Input and a small button inside it. Choosing a file, dropping one on it and the keyboard are the browser's own; `accept` and `multiple` are its own attributes.",
    element: "input",
    class: "in-file-input",
    css: "file-input.css",
    builds: { class: "in-input", css: "input.css" },
    attrs: { type: "file" },
    variants: {
      inVariant: {
        values: ["dropzone"],
        doc: "The look of the input: `dropzone` makes it a large dashed area to drop files on. A file dropped on the plain input is taken too.",
      },
    },
  }),
  component({
    name: "NumberField",
    standards: standards.numberField,
    kind: "enhanced",
    summary:
      'A number input with a button to either side that steps it down and up. Give it an `<Input type="number">` as its child, and the two names. The buttons are commands, answered by `inert-ui/commands`: where scripting is off they are not shown, and the input keeps the arrows the browser draws.',
    element: "div",
    class: "in-number-field",
    css: "number-field.css",
    parts: {
      inDecrease: step(
        "before",
        "--in-step-down",
        'The name of the button that steps the number down, such as "One seat fewer". A screen reader reads it; the button shows a minus sign.',
      ),
      inIncrease: step(
        "after",
        "--in-step-up",
        'The name of the button that steps the number up, such as "One seat more". A screen reader reads it; the button shows a plus sign.',
      ),
    },
  }),
  component({
    name: "OtpField",
    standards: standards.otpField,
    kind: "composed",
    summary:
      "A code of a few digits, each drawn in its own cell. It is one input, so pasting, the code a phone offers from a text message and a screen reader work as in any field. `maxlength` is how many cells there are, `4` to `8`.",
    element: "input",
    class: "in-otp-field",
    css: "otp-field.css",
    attrs: {
      type: "text",
      inputmode: "numeric",
      autocomplete: "one-time-code",
      pattern: "[0-9]*",
      maxlength: "6",
    },
    callbacks: {
      onInValueChange: {
        event: "input",
        read: "value",
        doc: "Called with the code typed so far, on every key.",
      },
    },
  }),
  component({
    name: "Rating",
    standards: standards.rating,
    kind: "composed",
    summary:
      'A score out of a few stars. It is a range input drawn as stars, so a click, a drag and the arrow keys set it, it can go back to none, and a form sends the number. `max` is how many stars there are, `3` to `10`; `step="0.5"` gives half stars. Name it with `aria-label`.',
    element: "input",
    class: "in-rating",
    css: "rating.css",
    attrs: { type: "range", min: "0", max: "5" },
    callbacks: {
      onInValueChange: {
        event: "input",
        read: "value",
        doc: "Called with the score, as a string, while it is being set.",
      },
    },
  }),
];
