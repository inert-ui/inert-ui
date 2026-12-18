import { component } from "./describe.ts";
import * as standards from "./standards.ts";

export default component({
  name: "Button",
  standards: standards.button,
  kind: "native",
  summary:
    'A button. Everything a `<button>` takes, it takes. It does not submit a form unless you give it `type="submit"`; inside a Dialog\'s closing form it gets that by itself.',
  element: "button",
  class: "in-button",
  css: "button.css",
  // A bare <button> in a form submits it. Ours does nothing until told to.
  attrs: { type: "button" },
  variants: {
    inVariant: {
      values: ["primary", "secondary", "outline", "danger", "ghost", "link"],
      doc: "The look of the button: `primary` for the main action, `secondary` for the one beside it (a tint of the accent), `outline` for an accent border with no fill, `danger` for a destructive one, `ghost` for one with no border or fill, `link` for one that reads as a link. Defaults to a plain bordered button.",
    },
    inSize: {
      values: ["xs", "sm", "lg", "xl"],
      doc: "The height: `xs`, `sm`, `lg` or `xl`. Defaults to the height shared by Button, Input and Select, which take the same sizes.",
    },
  },
});
