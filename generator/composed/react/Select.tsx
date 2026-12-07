// Part of inert-ui. Written by hand, once per framework: with `inMultiple` a
// Select prints other markup altogether, so it is not generated. It is held to
// html/select.html and html/multi-select.html like the rest.
import { Children, cloneElement, isValidElement, useId } from "react";
import type { ComponentProps, Key, ReactElement, ReactNode } from "react";
import type { Props } from "./elements.ts";
import { Option, type OptionProps } from "./Option.tsx";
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

/**
 * An option given as data. Any other key is an attribute of the option, named
 * as JSX names it, such as `disabled`. `key` is React's, not printed.
 */
export interface SelectOption extends Omit<OptionProps, "value" | "content" | "children"> {
  value: string;
  /** The content of the option: text, or anything React renders. Defaults to the value. */
  content?: ReactNode;
  key?: Key | undefined;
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
      children?: ReactNode;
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
 * the closed control, `name` goes to the checkboxes and `className` to the box
 * around both.
 */
interface MultipleProps
  extends
    Omit<ComponentProps<"button">, "name" | "value" | "defaultValue" | "type" | "children">,
    Sized {
  /** inert-ui: Whether several options can be chosen. The form gets one value for each ticked option, under the same `name`. */
  inMultiple: true;
  /** inert-ui: The text on the closed multi-select, followed by a count of the ticked options. Required with `inMultiple`. */
  inLabel: ReactNode;
  /** The name every ticked value is submitted under, one entry per value. */
  name?: string | undefined;
  /** The ticked values, when you hold them yourself. Needs `onInValueChange`. */
  value?: readonly string[] | undefined;
  /** The values ticked when the page loads. */
  defaultValue?: readonly string[] | undefined;
  /** inert-ui: Called with an array of every ticked value when an option is ticked or unticked. */
  onInValueChange?: ((values: string[]) => void) | undefined;
}

export type SingleSelectProps = SingleProps & Options;
export type MultipleSelectProps = MultipleProps & Options;
export type SelectProps = SingleSelectProps | MultipleSelectProps;

/** The options given as data, made into the `Option`s they stand for. */
function listed(options: readonly (string | SelectOption)[]): ReactNode {
  return options.map((option) => {
    if (typeof option === "string") {
      return (
        <Option key={option} value={option}>
          {option}
        </Option>
      );
    }
    const { content, key, ...attrs } = option;
    return (
      <Option key={key ?? option.value} {...attrs}>
        {content ?? option.value}
      </Option>
    );
  });
}

/**
 * inert-ui: A select whose picker and options are styled where the browser allows, and native elsewhere. Its options are `Option`s and may hold markup. Prints `<select class="in-select">`.
 *
 * With `inMultiple` it takes several values. HTML has no dropdown for that, so it is composed: a button, a popover and a checkbox for each option. Prints `<div class="in-multiselect">`.
 */
export function Select({
  inMultiple,
  inLabel,
  inOptions,
  children,
  ...rest
}: SelectProps): ReactElement {
  const options = inOptions ? listed(inOptions) : children;
  return inMultiple ? (
    <Multiple {...(rest as MultipleProps)} inLabel={inLabel}>
      {options}
    </Multiple>
  ) : (
    <Single {...(rest as SingleProps)}>{options}</Single>
  );
}

function Single({
  inSize,
  onInValueChange,
  onChange,
  className,
  children,
  ...rest
}: Omit<SingleProps, "inMultiple" | "inLabel"> & { children: ReactNode }): ReactElement {
  return (
    <select
      {...rest}
      className={className ? `in-select ${className}` : "in-select"}
      data-size={inSize}
      onChange={
        onInValueChange
          ? (event) => {
              onChange?.(event);
              onInValueChange(event.currentTarget.value);
            }
          : onChange
      }
    >
      {/* The closed control shows a copy of the chosen option. The browser
          fills it in before React arrives, so React is told to leave it. */}
      <button
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: "<selectedcontent></selectedcontent>" }}
      />
      {children}
    </select>
  );
}

/** What a row needs to know from the Select it is in. */
interface Picked {
  name: string | undefined;
  value: readonly string[] | undefined;
  defaultValue: readonly string[] | undefined;
}

function Multiple({
  inLabel,
  inSize,
  name,
  value,
  defaultValue,
  onInValueChange,
  id,
  className,
  disabled,
  children,
  ...rest
}: Omit<MultipleProps, "inMultiple"> & { children: ReactNode }): ReactElement {
  // An id is not state: this stays a Server Component.
  const generatedId = useId();
  const control = id ?? generatedId;
  const list = `${control}-options`;
  return (
    <div className={className ? `in-multiselect ${className}` : "in-multiselect"}>
      <button
        {...rest}
        className="in-button"
        type="button"
        id={control}
        disabled={disabled}
        data-size={inSize}
        commandfor={list}
        command="toggle-popover"
      >
        {inLabel}
      </button>
      {/* A fieldset is a group, named here by the button, and disabling it
          disables every checkbox in it. A change in any of them reaches it. */}
      <fieldset
        className="in-popover in-multiselect-options"
        id={list}
        popover=""
        aria-labelledby={control}
        disabled={disabled}
        onChange={
          onInValueChange
            ? (event) => {
                onInValueChange(
                  Array.from(
                    event.currentTarget.querySelectorAll<HTMLInputElement>(".in-checkbox:checked"),
                    (box) => box.value,
                  ),
                );
              }
            : undefined
        }
      >
        {rows(children, { name, value, defaultValue })}
      </fieldset>
      {/* Shows how many are ticked, counted in CSS. */}
      <span className="in-multiselect-count" aria-hidden="true" />
    </div>
  );
}

/**
 * Prints every option as a row. It sees the options you wrote, at any depth:
 * `Option` and plain `<option>` alike. It cannot see into a component of yours
 * that creates them in its own render.
 */
function rows(children: ReactNode, picked: Picked): ReactNode {
  return Children.map(children, (child) => {
    if (!isValidElement<Props>(child)) return child;
    if (child.type === Option || child.type === "option") {
      return <Row {...(child.props as OptionProps)} picked={picked} />;
    }
    const inner: unknown = child.props.children;
    if (inner === undefined || typeof inner === "function") return child;
    return cloneElement(child, {}, rows(inner as ReactNode, picked));
  });
}

/** A label around a checkbox: a Choice, with the option's value. */
function Row({
  value,
  disabled,
  selected,
  className,
  children,
  picked,
  ...rest
}: OptionProps & { picked: Picked }): ReactElement {
  const own = String(value ?? "");
  // Held by you, the box follows `value`. Left to the browser, it starts from
  // `defaultValue`, or from `selected` on the option.
  const ticked = picked.value
    ? { checked: picked.value.includes(own), readOnly: true }
    : { defaultChecked: picked.defaultValue ? picked.defaultValue.includes(own) : selected };
  return (
    <label
      {...(rest as ComponentProps<"label">)}
      className={className ? `in-choice ${className}` : "in-choice"}
    >
      <input
        className="in-checkbox"
        type="checkbox"
        name={picked.name}
        value={value}
        disabled={disabled}
        {...ticked}
      />
      {children}
    </label>
  );
}
