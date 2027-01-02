// Part of inert-ui. Written by hand, once per framework: with `inItems` it
// prints its Details itself, which one description cannot say. It is held to
// html/accordion.html like the rest.
import { defineComponent, h, useId } from "vue";
import type { IntrinsicElementAttributes, SlotsType, VNode } from "vue";
import { flag, ours, rendered, type Rendered } from "./vnodes.ts";
import "../../css/tokens.css";
import "../../css/base.css";
import "../../css/accordion.css";
import "../../css/details.css";

type Native = IntrinsicElementAttributes["div"];
type NativeDetails = IntrinsicElementAttributes["details"];

/** One question of an Accordion. Any other key is an attribute of its `<details>`, such as `open`. `key` is Vue's, not printed. */
export interface AccordionItem extends NativeDetails {
  /** The line that is always shown and opens the rest: text, a vnode, or a function that makes either. */
  summary: Rendered;
  /** The content shown when the question is open: text, a vnode, or a function that makes either. */
  content: Rendered;
  key?: PropertyKey | undefined;
}

export interface AccordionProps extends Native {
  /** inert-ui: The questions, in place of what is written inside, each as `{ summary, content }`. Any other key, such as `open`, is an attribute of that question's `<details>`. */
  inItems?: readonly AccordionItem[] | undefined;
  /** inert-ui: Whether only one question can be open at a time. Works with `inItems`. */
  inExclusive?: boolean | undefined;
}

export interface AccordionSlots {
  /** The Details of the accordion, written by hand. */
  default?: () => VNode[];
}

/** inert-ui: A stack of Details with a line between them. Give `inItems` the questions, or write the Details inside it. Prints `<div class="in-accordion">`. */
export const Accordion = /* @__PURE__ */ ours(
  defineComponent(
    (props: AccordionProps, { attrs, slots }) => {
      // An id is not state. It only ties the parts of this component together.
      const generatedId = useId();
      return () => {
        const name = flag(props.inExclusive)
          ? typeof attrs.id === "string"
            ? attrs.id
            : generatedId
          : undefined;
        return h(
          "div",
          { ...attrs, class: ["in-accordion", attrs.class] },
          props.inItems
            ? props.inItems.map((item, index) => {
                const {
                  summary,
                  content,
                  key,
                  class: own,
                  ...rest
                } = item as AccordionItem & {
                  class?: unknown;
                };
                return h(
                  "details",
                  { key: key ?? index, name, ...rest, class: ["in-details", own] },
                  [
                    h("summary", null, rendered(summary)),
                    h("div", { class: "in-details-content" }, rendered(content)),
                  ],
                );
              })
            : slots.default?.(),
        );
      };
    },
    {
      name: "Accordion",
      inheritAttrs: false,
      slots: Object as SlotsType<AccordionSlots>,
      props: ["inItems", "inExclusive"],
    },
  ),
);
