// Part of inert-ui. Written by hand, once per framework: with `inMultiple` a
// Select prints other markup altogether, so it is not generated. It is held to
// html/select.html and html/multi-select.html like the rest.
import { createUniqueId, omit, Show } from "solid-js";
import type { ComponentProps, JSX } from "@solidjs/web";
import { Option, RowsContext, type OptionProps } from "./Option.tsx";
import { call } from "./wire.ts";
import "../../css/tokens.css";
import "../../css/base.css";
import "../../css/select.css";
import "../../css/button.css";
import "../../css/popover.css";
import "../../css/checkbox.css";
import "../../css/choice.css";
import "../../css/multiselect.css";

interface Sized {
  /** inert-ui: The height: `sm` or `lg`. Defaults to the height shared by Button, Input and Select. Sets `data-size`. */
  inSize?: "sm" | "lg" | undefined;
}

/** An option given as data. Any other key is an attribute of the option, such as `disabled`. */
export interface SelectOption extends Omit<OptionProps, "value" | "content" | "children"> {
  value: string;
  /** The content of the option: text, or anything Solid renders. Defaults to the value. */
  content?: JSX.Element;
}

/** The options as data, or as children: one or the other. */
type Options =
  | {
      /** inert-ui: The options, in place of children. Each is a string, used as both value and text, or `{ value, content }`; any other key, such as `disabled`, is an attribute of the `<option>`. */
      inOptions: readonly (string | SelectOption)[];
      children?: never;
    }
  | {
      inOptions?: undefined;
      /** The options of the select: `Option`s, and `<optgroup>`s holding them. */
      children?: JSX.Element;
    };

/** A Select that takes one value: every attribute of `<select>`. */
interface SingleProps extends Omit<ComponentProps<"select">, "children">, Sized {
  inMultiple?: false | undefined;
  inLabel?: undefined;
  /** inert-ui: Called with the value of the chosen option when the choice changes. */
  onInValueChange?: ((value: string) => void) | undefined;
}

/**
 * A Select that takes several values. Every attribute of `<button>` goes to
 * the closed control, `name` goes to the checkboxes and `class` to the box
 * around both.
 */
interface MultipleProps
  extends Omit<ComponentProps<"button">, "name" | "value" | "type" | "children">, Sized {
  /** inert-ui: Whether several options can be chosen. The form gets one value for each ticked option, under the same `name`. */
  inMultiple: true;
  /** inert-ui: The text on the closed multi-select, followed by a count of the ticked options. Required with `inMultiple`. */
  inLabel: JSX.Element;
  /** The name every ticked value is submitted under, one entry per value. */
  name?: string | undefined;
  /** inert-ui: Called with an array of every ticked value when an option is ticked or unticked. */
  onInValueChange?: ((values: string[]) => void) | undefined;
}

export type SingleSelectProps = SingleProps & Options;
export type MultipleSelectProps = MultipleProps & Options;
export type SelectProps = SingleSelectProps | MultipleSelectProps;

/**
 * The options: given as data, made into the `Option`s they stand for, or as
 * children. Called where they are printed, so a multi-select's options are
 * made inside the context that tells them they are rows.
 */
function options(props: SelectProps): JSX.Element {
  const given = props.inOptions;
  if (!given) return props.children;
  return given.map((option) =>
    typeof option === "string" ? (
      <Option value={option}>{option}</Option>
    ) : (
      <Option {...omit(option, "content")}>{option.content ?? option.value}</Option>
    ),
  );
}

/**
 * inert-ui: A select whose picker and options are styled where the browser allows, and native elsewhere. Its options are `Option`s and may hold markup. Prints `<select class="in-select">`.
 *
 * With `inMultiple` it takes several values. HTML has no dropdown for that, so it is composed: a button, a popover and a checkbox for each option. Prints `<div class="in-multiselect">`.
 */
export function Select(props: SelectProps): JSX.Element {
  return (
    <Show when={props.inMultiple} fallback={<Single {...(props as SingleSelectProps)} />}>
      <Multiple {...(props as MultipleSelectProps)} />
    </Show>
  );
}

function Single(props: SingleSelectProps): JSX.Element {
  const rest = omit(
    props,
    "inMultiple",
    "inLabel",
    "inSize",
    "onInValueChange",
    "onChange",
    "class",
    "children",
    "inOptions",
  );
  // The consumer's own native handler runs first.
  const onChange = (event: Event & { currentTarget: HTMLSelectElement }) => {
    call(props.onChange, event);
    props.onInValueChange?.(event.currentTarget.value);
  };
  return (
    <select
      {...rest}
      class={["in-select", props.class]}
      data-size={props.inSize}
      onChange={"onInValueChange" in props ? onChange : props.onChange}
    >
      {/* The closed control shows a copy of the chosen option. */}
      <button>
        <selectedcontent />
      </button>
      {options(props)}
    </select>
  );
}

function Multiple(props: MultipleSelectProps): JSX.Element {
  const rest = omit(
    props,
    "inMultiple",
    "inLabel",
    "inSize",
    "name",
    "onInValueChange",
    "id",
    "class",
    "children",
    "inOptions",
  );
  // An id is not state. It only ties the parts of this component together.
  const generatedId = `in-${createUniqueId()}`;
  const control = () => props.id || generatedId;
  const onChange = (event: Event & { currentTarget: HTMLFieldSetElement }) => {
    props.onInValueChange?.(
      Array.from(
        event.currentTarget.querySelectorAll<HTMLInputElement>(".in-checkbox:checked"),
        (box) => box.value,
      ),
    );
  };
  return (
    <div class={["in-multiselect", props.class]}>
      <button
        {...rest}
        class="in-button"
        type="button"
        id={control()}
        data-size={props.inSize}
        commandfor={`${control()}-options`}
        command="toggle-popover"
      >
        {props.inLabel}
      </button>
      {/* A fieldset is a group, named here by the button, and disabling it
          disables every checkbox in it. A change in any of them reaches it. */}
      <fieldset
        class="in-popover in-multiselect-options"
        id={`${control()}-options`}
        popover=""
        aria-labelledby={control()}
        disabled={props.disabled}
        onChange={"onInValueChange" in props ? onChange : undefined}
      >
        <RowsContext value={{ name: () => props.name }}>{options(props)}</RowsContext>
      </fieldset>
      {/* Shows how many are ticked, counted in CSS. */}
      <span class="in-multiselect-count" aria-hidden="true" />
    </div>
  );
}
