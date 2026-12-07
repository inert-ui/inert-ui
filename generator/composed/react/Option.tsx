// Part of inert-ui. Written by hand, once per framework: what an Option prints
// depends on the Select it is in, so it is not generated.
import type { ComponentProps, ReactElement } from "react";

export type OptionProps = ComponentProps<"option">;

/**
 * inert-ui: One option of a Select. Takes what `<option>` takes, and content that may hold markup. Prints `<option>`.
 *
 * In a Select with `inMultiple`, the Select prints it as a checkbox row instead.
 */
export function Option(props: OptionProps): ReactElement {
  return <option {...props} />;
}
