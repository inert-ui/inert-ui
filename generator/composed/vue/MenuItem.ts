// Part of inert-ui. Written by hand, once per framework: with `action` it
// prints a form around its button, which one description cannot say. It is
// held to html/popover.html like the rest.
import { defineComponent, h } from "vue";
import type { IntrinsicElementAttributes, SlotsType, VNode } from "vue";
import { ours } from "./vnodes.ts";
import "../../css/tokens.css";
import "../../css/base.css";
import "../../css/menu.css";

type Native = IntrinsicElementAttributes["button"];

export interface MenuItemProps extends Native {
  /** inert-ui: The look of the item: `danger` for a destructive action, such as Delete. Sets `data-variant`. */
  inVariant?: "danger" | undefined;
  /** The URL the item sends a form to when pressed. The item becomes that form's submit button, and its `name` and `value` are sent. */
  action?: string | undefined;
  /** The method the item's form is sent with. Defaults to `post`. */
  method?: "post" | "get" | undefined;
}

export interface MenuItemSlots {
  /** What the item says. */
  default?: () => VNode[];
}

/** inert-ui: An action in a Menu. A button: give it `action` to send a form, or `type="submit"` and `form` to submit a form elsewhere. Prints `<button class="in-menu-item">`, inside a `<form>` with `action`. */
export const MenuItem = /* @__PURE__ */ ours(
  defineComponent(
    (props: MenuItemProps, { attrs, slots }) =>
      () => {
        const look = { class: ["in-menu-item", attrs.class], "data-variant": props.inVariant };
        if (props.action === undefined) {
          return h("button", { type: "button", ...attrs, ...look }, slots.default?.());
        }
        return h(
          "form",
          { action: props.action, method: props.method ?? "post" },
          h("button", { ...attrs, type: "submit", ...look }, slots.default?.()),
        );
      },
    {
      name: "MenuItem",
      inheritAttrs: false,
      slots: Object as SlotsType<MenuItemSlots>,
      props: ["inVariant", "action", "method"],
    },
  ),
);
