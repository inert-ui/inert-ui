// Part of inert-ui. Written by hand, once per framework: with `action` it
// prints a form around its button, which one description cannot say. It is
// held to html/popover.html like the rest.
import { omit, Show } from "solid-js";
import type { ComponentProps, JSX } from "@solidjs/web";
import "../../css/tokens.css";
import "../../css/base.css";
import "../../css/menu.css";

export interface MenuItemProps extends ComponentProps<"button"> {
  /** inert-ui: The look of the item: `danger` for a destructive action, such as Delete. Sets `data-variant`. */
  inVariant?: "danger" | undefined;
  /** The URL or action the item sends a form to when pressed. The item becomes that form's submit button, and its `name` and `value` are sent. */
  action?: JSX.FormHTMLAttributes<HTMLFormElement>["action"];
  /** The method the item's form is sent with. Defaults to `post`. */
  method?: "post" | "get" | undefined;
}

/** inert-ui: An action in a Menu. A button: give it `action` to send a form, or `type="submit"` and `form` to submit a form elsewhere. Prints `<button class="in-menu-item">`, inside a `<form>` with `action`. */
export function MenuItem(props: MenuItemProps): JSX.Element {
  const rest = omit(props, "inVariant", "action", "method", "class");
  return (
    <Show
      when={props.action !== undefined}
      fallback={
        <button
          type="button"
          {...rest}
          class={["in-menu-item", props.class]}
          data-variant={props.inVariant}
        />
      }
    >
      <form action={props.action} method={props.method ?? "post"}>
        <button
          {...rest}
          type="submit"
          class={["in-menu-item", props.class]}
          data-variant={props.inVariant}
        />
      </form>
    </Show>
  );
}
