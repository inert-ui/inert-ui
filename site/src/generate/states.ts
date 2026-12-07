// The states a browser holds for what a component prints, and the selector
// that styles each. There is no state to read in script: this is the list.
import type { Description } from "../../../components/describe.ts";

type State = readonly [state: string, selector: string];

const focus: State = ["Focused from the keyboard", ":focus-visible"];
const hover: State = ["Hovered", ":hover"];
const disabled: State = ["Disabled", ":disabled"];
const invalid: State = ["Invalid, once the person has tried", ":user-invalid"];
const popover: readonly State[] = [["Open", ":popover-open"]];
const text: readonly State[] = [
  focus,
  disabled,
  invalid,
  ["Empty, showing its placeholder", ":placeholder-shown"],
  ["Read-only", ":read-only"],
];

const byElement: Partial<Record<string, readonly State[]>> = {
  button: [hover, ["Pressed", ":active"], focus, disabled],
  a: [hover, focus, ["The current page", '[aria-current="page"]']],
  dialog: [
    ["Open", "[open]"],
    ["Open as a modal", ":modal"],
    ["The veil behind it", "::backdrop"],
  ],
  details: [
    ["Open", "[open]"],
    ["Its content", "::details-content"],
  ],
  select: [focus, disabled, invalid, ["Its picker is open", ":open"]],
  option: [
    ["Chosen", ":checked"],
    ["Disabled", ":disabled"],
  ],
  textarea: text,
  progress: [["Without a value", ":indeterminate"]],
  fieldset: [disabled],
};

const byType: Partial<Record<string, readonly State[]>> = {
  checkbox: [["Ticked", ":checked"], ["Neither", ":indeterminate"], focus, disabled, invalid],
  radio: [["Chosen", ":checked"], focus, disabled, invalid],
  range: [focus, disabled],
  date: [focus, disabled, invalid],
};

export function states(d: Description): readonly State[] {
  if (d.attrs && "popover" in d.attrs) return popover;
  if (d.element === "input") return byType[d.attrs?.["type"] ?? ""] ?? text;
  return byElement[d.element] ?? [];
}
