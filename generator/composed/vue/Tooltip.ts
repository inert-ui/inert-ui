// Part of inert-ui. Written by hand, once per framework: a trigger given as
// text becomes a Button of ours, which one description cannot say. It is held
// to html/tooltip.html like the rest.
import { defineComponent, h, useId } from "vue";
import type { IntrinsicElementAttributes, SlotsType, VNode } from "vue";
import { Button } from "./Button.ts";
import { ours, together, wire } from "./vnodes.ts";
import "../../css/tokens.css";
import "../../css/base.css";
import "../../css/tooltip.css";

type Native = IntrinsicElementAttributes["span"];

export interface TooltipProps extends Native {
  /**
   * inert-ui: The button that opens the tooltip, as text: it is shown in a small
   * ghost Button. For an element such as a `<Button>`, write it in the slot of
   * the same name. Without either, only the tooltip is printed, for a button
   * elsewhere that points at its `id`.
   */
  inTrigger?: string | number | undefined;
  /** inert-ui: The accessible name of a text trigger. Give one when the text, such as `?`, does not say what the button is for. */
  inTriggerLabel?: string | undefined;
}

export interface TooltipSlots {
  /** What the tooltip says. */
  default?: () => VNode[];
  /** inert-ui: The button that opens the tooltip, such as a `<Button>`. The first element written in the slot is pointed at the tooltip. */
  inTrigger?: () => VNode[];
}

/** inert-ui: A short note anchored above the button that opens it. A click, a tap or Enter opens it in every browser, and hovering or focusing the button does too where the browser has interest invokers. Esc and a click outside close it. Prints `<span class="in-tooltip" popover role="tooltip">`. */
export const Tooltip = /* @__PURE__ */ ours(
  defineComponent(
    (props: TooltipProps, { attrs, slots }) => {
      // An id is not state. It only ties the parts of this component together.
      const generatedId = useId();
      return () => {
        const target = typeof attrs.id === "string" ? attrs.id : generatedId;
        // A click opens it everywhere; hover and focus open it where the browser can.
        const opens = { commandfor: target, command: "show-popover", interestfor: target };
        const text = props.inTrigger;
        const trigger = slots.inTrigger
          ? wire(slots.inTrigger(), opens)
          : text !== undefined && text !== ""
            ? h(
                Button,
                { inVariant: "ghost", inSize: "sm", "aria-label": props.inTriggerLabel, ...opens },
                () => text,
              )
            : undefined;
        return together(
          trigger,
          h(
            "span",
            {
              popover: "",
              role: "tooltip",
              ...attrs,
              id: trigger ? target : attrs.id,
              class: ["in-tooltip", attrs.class],
            },
            slots.default?.(),
          ),
        );
      };
    },
    {
      name: "Tooltip",
      inheritAttrs: false,
      slots: Object as SlotsType<TooltipSlots>,
      props: ["inTrigger", "inTriggerLabel"],
    },
  ),
);
