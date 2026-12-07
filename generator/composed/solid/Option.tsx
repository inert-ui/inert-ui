// Part of inert-ui. Written by hand, once per framework: what an Option prints
// depends on the Select it is in, so it is not generated.
import { createContext, omit, useContext } from "solid-js";
import type { ComponentProps, JSX } from "@solidjs/web";

/** What a Select that takes several values tells the options inside it. */
export interface Rows {
  /** The name every ticked value is submitted under, one entry per value. */
  name: () => string | undefined;
}

/**
 * Set by a Select with `inMultiple`, read by its options. Solid cannot change
 * an element once it is created, so the option has to know where it is when it
 * is created. This passes one name down. It is not state.
 */
export const RowsContext = createContext<Rows | null>(null);

export type OptionProps = ComponentProps<"option">;

/**
 * inert-ui: One option of a Select. Takes what `<option>` takes, and content that may hold markup. Prints `<option>`.
 *
 * In a Select with `inMultiple` it prints a checkbox row: `<label class="in-choice">` around `<input class="in-checkbox" type="checkbox">`. `value` and `disabled` go to the checkbox, and `selected` ticks it.
 */
export function Option(props: OptionProps): JSX.Element {
  const rows = useContext(RowsContext);
  if (!rows) return <option {...props} />;
  const rest = omit(props, "value", "disabled", "selected", "class", "children");
  return (
    <label {...(rest as ComponentProps<"label">)} class={["in-choice", props.class]}>
      <input
        class="in-checkbox"
        type="checkbox"
        name={rows.name()}
        value={props.value}
        disabled={props.disabled}
        checked={props.selected}
      />
      {props.children}
    </label>
  );
}
