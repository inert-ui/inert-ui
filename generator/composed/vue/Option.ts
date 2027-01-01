// Part of inert-ui. Written by hand, once per framework: what an Option prints
// depends on the Select it is in, so it is not generated.
//
// The Select says what it is through `provide`, and the Option asks with
// `inject`. That is the one use of context in the Vue components, as rule 7
// allows it: it passes attributes down and holds no state. It is how an Option
// written inside a component of the consumer's, or in a `v-for`, is found.
import { defineComponent, h, inject } from "vue";
import type { InjectionKey, IntrinsicElementAttributes, SlotsType, VNode } from "vue";
import { type Attrs, type Children, flag, ours } from "./vnodes.ts";

export type OptionProps = IntrinsicElementAttributes["option"];

export interface OptionSlots {
  /** The content of the option. It may hold markup. */
  default?: () => VNode[];
}

/** What an Option needs to know from the Select it is in. Each is asked when the Option renders. */
export interface Picked {
  /** Whether the Select takes several values, and so prints rows. */
  multiple: () => boolean;
  /** The name every ticked value is submitted under. */
  name: () => unknown;
  /** What `v-model` holds, if the Select has one: a value, or a list of them. */
  model: () => unknown;
}

export const PICKED: InjectionKey<Picked> = Symbol("inert-ui select");

const text = (value: unknown): string =>
  typeof value === "string" || typeof value === "number" ? String(value) : "";

/** An option's attributes in a Select that takes one value: chosen where `v-model` says so. */
export function chosen(attrs: Attrs, picked: Picked): Attrs {
  const model = picked.model();
  return model === undefined ? attrs : { ...attrs, selected: text(attrs.value) === text(model) };
}

/** A label around a checkbox: a Choice, with the option's value. */
export function row(attrs: Attrs, content: Children, picked: Picked): VNode {
  const { value, disabled, selected, class: own, ...rest } = attrs;
  const model = picked.model();
  // Held by `v-model`, the box follows it. Left to the browser, it starts from
  // `selected` on the option.
  const checked = Array.isArray(model) ? model.map(text).includes(text(value)) : flag(selected);
  return h("label", { ...rest, class: ["in-choice", own] }, [
    h("input", {
      class: "in-checkbox",
      type: "checkbox",
      name: picked.name(),
      value,
      disabled,
      checked,
    }),
    content,
  ]);
}

/**
 * inert-ui: One option of a Select. Takes what `<option>` takes, and content that may hold markup. Prints `<option>`.
 *
 * In a Select with `inMultiple`, it prints a checkbox row instead.
 */
export const Option = /* @__PURE__ */ ours(
  defineComponent(
    (_props: OptionProps, { attrs, slots }) => {
      const picked = inject(PICKED, undefined);
      return () => {
        if (!picked) return h("option", attrs, slots.default?.());
        return picked.multiple()
          ? row(attrs, slots.default?.(), picked)
          : h("option", chosen(attrs, picked), slots.default?.());
      };
    },
    { name: "Option", inheritAttrs: false, slots: Object as SlotsType<OptionSlots> },
  ),
);
