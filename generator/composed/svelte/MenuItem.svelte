<!--
  Part of inert-ui. Written by hand, once per framework: with `action` it
  prints a form around its button, which one description cannot say. It is
  held to html/popover.html like the rest.
-->
<!--
  @component
  inert-ui: An action in a Menu. A button: give it `action` to send a form, or `type="submit"` and `form` to submit a form elsewhere. Prints `<button class="in-menu-item">`, inside a `<form>` with `action`.
-->
<script lang="ts">
  import type { SvelteHTMLElements } from "svelte/elements";
  import { take } from "./context.ts";
  import "../../css/tokens.css";
  import "../../css/base.css";
  import "../../css/menu.css";

  type Native = SvelteHTMLElements["button"];
  interface Props extends Native {
    /** inert-ui: The look of the item: `danger` for a destructive action, such as Delete. Sets `data-variant`. */
    inVariant?: "danger" | undefined;
    /** The URL the item sends a form to when pressed. The item becomes that form's submit button, and its `name` and `value` are sent. */
    action?: string | undefined;
    /** The method the item's form is sent with. Defaults to `post`. */
    method?: "post" | "get" | undefined;
  }

  let {
    inVariant,
    action,
    method = "post",
    class: className,
    children,
    ...rest
  }: Props = $props();
  // The trigger of a Dialog, a Popover or a Menu is pointed at it here.
  const trigger = take("trigger");
</script>

{#if action === undefined}<button
    type="button"
    {...rest}
    {...trigger?.()}
    class={["in-menu-item", className]}
    data-variant={inVariant}>{@render children?.()}</button
  >{:else}<form {action} {method}
    ><button
      {...rest}
      {...trigger?.()}
      type="submit"
      class={["in-menu-item", className]}
      data-variant={inVariant}>{@render children?.()}</button
    ></form
  >{/if}
