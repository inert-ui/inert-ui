import { component } from "./describe.ts";
import * as standards from "./standards.ts";

export default component({
  name: "Option",
  standards: standards.option,
  kind: "native",
  summary:
    "One option of a Select. Takes what `<option>` takes: `value`, `disabled`, `selected`, and content that may hold markup. Written the same whether the Select takes one value or several.",
  element: "option",
  class: "in-choice",
  css: "choice.css",
  prints:
    '`<option>`. In a Select with `inMultiple`: `<label class="in-choice">` holding `<input class="in-checkbox" type="checkbox">`',
  // Written by hand: what it prints depends on the Select it is in.
  composed: { props: {} },
});
