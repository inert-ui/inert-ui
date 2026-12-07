// Part of inert-ui. Written by hand, once per framework: with `action` it
// prints a form around its button, which one description cannot say. It is
// held to html/popover.html like the rest.
import type { ComponentProps, ReactElement } from "react";
import "../../css/tokens.css";
import "../../css/base.css";
import "../../css/menu.css";

export interface MenuItemProps extends ComponentProps<"button"> {
  /** inert-ui: The look of the item: `danger` for a destructive action, such as Delete. Sets `data-variant`. */
  inVariant?: "danger" | undefined;
  /** The URL or server action the item sends a form to when pressed. The item becomes that form's submit button, and its `name` and `value` are sent. */
  action?: ComponentProps<"form">["action"];
  /** The method the item's form is sent with. Defaults to `post`. */
  method?: "post" | "get" | undefined;
}

/** inert-ui: An action in a Menu. A button: give it `action` to send a form, or `type="submit"` and `form` to submit a form elsewhere. Prints `<button class="in-menu-item">`, inside a `<form>` with `action`. */
export function MenuItem({
  inVariant,
  action,
  method,
  className,
  ...rest
}: MenuItemProps): ReactElement {
  const classes = className ? "in-menu-item " + className : "in-menu-item";
  if (action === undefined) {
    return <button type="button" {...rest} className={classes} data-variant={inVariant} />;
  }
  // React sets the method itself when the action is a function.
  return (
    <form action={action} method={typeof action === "function" ? undefined : (method ?? "post")}>
      <button {...rest} type="submit" className={classes} data-variant={inVariant} />
    </form>
  );
}
