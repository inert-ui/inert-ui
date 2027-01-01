// Part of inert-ui. Written by hand, once per framework: with `inMultiple` a
// Select prints other markup altogether, so it is not generated. It is held to
// html/select.html and html/multi-select.html like the rest.
import { defineComponent, Fragment, h, isVNode, provide, useId } from "vue";
import type {
  AllowedComponentProps,
  ComponentCustomProps,
  DefineSetupFnComponent,
  IntrinsicElementAttributes,
  SlotsType,
  VNode,
  VNodeProps,
} from "vue";
import { chosen, Option, type OptionProps, PICKED, type Picked, row } from "./Option.ts";
import {
  after,
  type Children,
  flag,
  held,
  holding,
  mapVNodes,
  ours,
  rendered,
  type Rendered,
} from "./vnodes.ts";
import "../../css/tokens.css";
import "../../css/base.css";
import "../../css/select.css";
import "../../css/button.css";
import "../../css/popover.css";
import "../../css/checkbox.css";
import "../../css/choice.css";
import "../../css/multiselect.css";

type Native = IntrinsicElementAttributes["select"];

/**
 * An option given as data. Any other key is an attribute of the option, such
 * as `disabled`. `key` is Vue's, not printed.
 */
export interface SelectOption extends Omit<OptionProps, "value"> {
  value: string;
  /** The content of the option: text, a vnode, or a function that makes either. Defaults to the value. */
  content?: Rendered;
  key?: PropertyKey | undefined;
}

interface Shared extends Native {
  /** inert-ui: The height: `xs`, `sm`, `lg` or `xl`. Defaults to the height shared by Button, Input and Select. Sets `data-size`. */
  inSize?: "xs" | "sm" | "lg" | "xl" | undefined;
  /** inert-ui: The options, in place of what is written inside. Each is a string, used as both value and text, or `{ value, content }`; any other key, such as `disabled`, is an attribute of the `<option>`. */
  inOptions?: readonly (string | SelectOption)[] | undefined;
}

/**
 * What a Select takes. `Many` is whether it takes several values, and a type
 * checker reads it from `inMultiple`: it decides what the callback and
 * `v-model` are given, one value or a list of them.
 *
 * With several, every attribute goes to the closed control, a `<button>`;
 * `name` goes to the checkboxes and `class` to the box around both.
 */
export interface SelectPropsOf<Many extends boolean = false> extends Shared {
  /** inert-ui: Whether several options can be chosen. The form gets one value for each ticked option, under the same `name`. */
  inMultiple?: Many | undefined;
  /** inert-ui: The text on the closed multi-select, followed by a count of the ticked options. Required with `inMultiple`, here or as a slot of the same name. */
  inLabel?: (Many extends true ? string | number : never) | undefined;
  /** inert-ui: Called with the value of the chosen option when the choice changes. With `inMultiple`, with an array of every ticked value. */
  onInValueChange?: ((value: Many extends true ? string[] : string) => void) | undefined;
  /** What `v-model` holds: the value of the chosen option, which the server prints as the one chosen. With `inMultiple`, the ticked values. */
  modelValue?: (Many extends true ? readonly string[] : string | number) | undefined;
  /** The listener `v-model` passes. Write `v-model`, not this. */
  "onUpdate:modelValue"?: ((value: Many extends true ? string[] : string) => void) | undefined;
}

/** A Select that takes one value: every attribute of `<select>`. */
export type SingleSelectProps = SelectPropsOf;

/** A Select that takes several values. */
export type MultipleSelectProps = SelectPropsOf<true> & { inMultiple: true };

export type SelectProps = SingleSelectProps | MultipleSelectProps;

export interface SelectSlots {
  /** The options of the select: `Option`s, and `<optgroup>`s holding them. */
  default?: () => VNode[];
  /** inert-ui: The text on the closed multi-select, as markup. */
  inLabel?: () => VNode[];
}

/**
 * The Select as a type checker sees it: `Many` is read from `inMultiple`. Vue
 * would give the union of the two forms, and against a union a listener
 * written in a template has no type for its parameter. So the type is
 * written here and the component is given it.
 */
type SelectComponent = new <Many extends boolean = false>(
  props: SelectPropsOf<Many> & VNodeProps & AllowedComponentProps & ComponentCustomProps,
) => InstanceType<DefineSetupFnComponent<SelectPropsOf<Many>, [], SlotsType<SelectSlots>>>;

/** The options given as data, made into the `Option`s they stand for. */
function listed(options: readonly (string | SelectOption)[]): VNode[] {
  return options.map((option) => {
    if (typeof option === "string") return h(Option, { key: option, value: option }, () => option);
    const { content, key, ...attrs } = option;
    return h(Option, { key: key ?? option.value, ...attrs }, () =>
      rendered(content ?? option.value),
    );
  });
}

/** A plain `<option>`, as opposed to an `Option`, which asks what it is in by itself. */
const isPlain = (vnode: VNode): boolean => vnode.type === "option";

/**
 * Prints every plain `<option>` as a row. An `Option` prints its own. It sees
 * the options written in the template, at any depth.
 */
function rows(children: unknown, picked: Picked): unknown {
  if (Array.isArray(children)) return children.map((child: unknown) => rows(child, picked));
  if (!isVNode(children)) return children;
  if (isPlain(children)) return row(children.props ?? {}, held(children), picked);
  const inner = children.children;
  if ((children.type === Fragment || typeof children.type === "string") && Array.isArray(inner)) {
    return holding(children, rows(inner, picked));
  }
  return children;
}

/**
 * inert-ui: A select whose picker and options are styled where the browser allows, and native elsewhere. Its options are `Option`s and may hold markup. Prints `<select class="in-select">`.
 *
 * With `inMultiple` it takes several values. HTML has no dropdown for that, so it is composed: a button, a popover and a checkbox for each option. Prints `<div class="in-multiselect">`.
 */
export const Select = /* @__PURE__ */ ours(
  defineComponent(
    (props: SelectProps, { attrs, slots }) => {
      // An id is not state. It only ties the parts of this component together.
      const generatedId = useId();
      // What an Option inside asks: it holds nothing, and reads the props as they are.
      const picked: Picked = {
        multiple: () => flag(props.inMultiple) === true,
        name: () => attrs.name,
        model: () => props.modelValue,
      };
      provide(PICKED, picked);
      return () => {
        const options: unknown = props.inOptions ? listed(props.inOptions) : slots.default?.();
        const model = props.modelValue;
        const heard = props.onInValueChange ?? props["onUpdate:modelValue"];
        const tell = (value: unknown): void => {
          (props.onInValueChange as ((value: unknown) => void) | undefined)?.(value);
          (props["onUpdate:modelValue"] as ((value: unknown) => void) | undefined)?.(value);
        };

        if (!flag(props.inMultiple)) {
          // `v-model` is the option that is chosen. An Option marks itself, so
          // the server prints the select with the right one showing. A plain
          // `<option>` is marked here.
          const marked =
            model === undefined
              ? options
              : mapVNodes(options, (vnode) =>
                  isPlain(vnode) ? chosen(vnode.props ?? {}, picked) : undefined,
                );
          return h(
            "select",
            {
              ...attrs,
              class: ["in-select", attrs.class],
              "data-size": props.inSize,
              onChange: heard
                ? after(attrs.onChange, (event: Event) => {
                    tell((event.currentTarget as HTMLSelectElement).value);
                  })
                : attrs.onChange,
            },
            [
              // The closed control shows a copy of the chosen option. The browser
              // fills it in, so it is printed as HTML and left alone.
              h("button", { innerHTML: "<selectedcontent></selectedcontent>" }),
              marked as Children,
            ],
          );
        }

        const { class: own, id, disabled, ...others } = attrs;
        // `name` is the checkboxes', which ask for it themselves.
        const rest = Object.fromEntries(Object.entries(others).filter(([key]) => key !== "name"));
        const control = typeof id === "string" ? id : generatedId;
        const popover = `${control}-options`;
        const label = slots.inLabel ? slots.inLabel() : props.inLabel;
        return h("div", { class: ["in-multiselect", own] }, [
          h(
            "button",
            {
              ...rest,
              class: "in-button",
              type: "button",
              id: control,
              disabled,
              "data-size": props.inSize,
              commandfor: popover,
              command: "toggle-popover",
            },
            label,
          ),
          // A fieldset is a group, named here by the button, and disabling it
          // disables every checkbox in it. A change in any of them reaches it.
          h(
            "fieldset",
            {
              class: "in-popover in-multiselect-options",
              id: popover,
              popover: "",
              "aria-labelledby": control,
              disabled,
              onChange: heard
                ? (event: Event) => {
                    tell(
                      Array.from(
                        (event.currentTarget as HTMLElement).querySelectorAll<HTMLInputElement>(
                          ".in-checkbox:checked",
                        ),
                        (box) => box.value,
                      ),
                    );
                  }
                : undefined,
            },
            rows(options, picked) as Children,
          ),
          // Shows how many are ticked, counted in CSS.
          h("span", { class: "in-multiselect-count", "aria-hidden": "true" }),
        ]);
      };
    },
    {
      name: "Select",
      inheritAttrs: false,
      slots: Object as SlotsType<SelectSlots>,
      props: [
        "inSize",
        "inMultiple",
        "inLabel",
        "inOptions",
        "onInValueChange",
        "modelValue",
        "onUpdate:modelValue",
      ],
    },
  ),
) as unknown as SelectComponent;
