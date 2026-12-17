<!--
  Part of inert-ui. Written by hand, once per framework: a composed component
  has no single element to describe, so it is not generated. It is built from
  the generated components and held to html/confirm-dialog.html like the rest.
-->
<!--
  @component
  inert-ui: A Dialog that asks one question and has two buttons. For any other layout, compose a Dialog. Prints `<dialog class="in-dialog" role="alertdialog" closedby="closerequest">`.
-->
<script lang="ts">
  import type { Snippet } from "svelte";
  import type { SvelteHTMLElements } from "svelte/elements";
  import Button from "./Button.svelte";
  import Dialog from "./Dialog.svelte";
  import DialogFooter from "./DialogFooter.svelte";
  import DialogHeader from "./DialogHeader.svelte";
  import { present, type Attrs } from "./context.ts";

  interface Props extends Omit<SvelteHTMLElements["dialog"], "children" | "title"> {
    /** inert-ui: The element that opens the dialog, such as a `<Button>`. Pass a snippet: our components inside it are wired for you; spread the snippet's argument on any other element. */
    inTrigger?: Snippet<[Attrs]> | undefined;
    /** inert-ui: The question the dialog asks, shown as its heading. Required. */
    inTitle: string;
    /** inert-ui: A line under the question that explains it. Screen readers read it after the question. */
    inDescription?: string | false | null | undefined;
    /** inert-ui: The text of the button that goes ahead, such as "Delete". Required: say what it does, not "OK". */
    inConfirmLabel: string;
    /** inert-ui: The text of the button that backs out. Defaults to "Cancel". */
    inCancelLabel?: string | undefined;
    /** inert-ui: The look of the button that goes ahead: `primary` or `danger`. Sets `data-variant` on that button. */
    inVariant?: "primary" | "danger" | undefined;
    /** inert-ui: Whether the dialog is open, as a modal. Needs JavaScript: without it the dialog stays closed. */
    inOpen?: boolean | undefined;
    /** inert-ui: Called with `true` when the dialog opens and `false` when it closes, however that happened. */
    onInOpenChange?: ((open: boolean) => void) | undefined;
    /** The URL the confirm button sends a form to. Without it, confirming only closes the dialog. */
    action?: string | undefined;
    /** The method the confirm form is sent with. Defaults to `post`. */
    method?: "post" | "get" | undefined;
    /** inert-ui: Called when the person presses the button that goes ahead. Without `action`, this is the whole action. */
    onInConfirm?: (() => void) | undefined;
    /** inert-ui: Called when the person presses the cancel button. */
    onInCancel?: (() => void) | undefined;
  }

  let {
    inTrigger,
    inTitle,
    inDescription,
    inConfirmLabel,
    inCancelLabel = "Cancel",
    inVariant = "primary",
    action,
    method = "post",
    onInConfirm,
    onInCancel,
    id,
    ...rest
  }: Props = $props();

  // An id is not state. It only ties the parts of this component together.
  const generatedId = $props.id();
  const target = $derived(id ?? generatedId);
</script>

<!-- Svelte's Dialog cannot see its heading or its buttons, so the name and the
     submit types are written here by hand. -->
<Dialog
  role="alertdialog"
  closedby="closerequest"
  aria-labelledby={target + "-title"}
  aria-describedby={present(inDescription) ? target + "-description" : undefined}
  {...rest}
  id={target}
  {inTrigger}
  ><DialogHeader
    ><h2 id={target + "-title"}>{inTitle}</h2>{#if present(inDescription)}<p
        id={target + "-description"}>{inDescription}</p
      >{/if}</DialogHeader
  ><DialogFooter
    ><form method="dialog" onsubmit={onInCancel ? () => onInCancel() : undefined}
      ><Button type="submit">{inCancelLabel}</Button></form
    ><form
      {action}
      method={action === undefined ? "dialog" : method}
      onsubmit={onInConfirm ? () => onInConfirm() : undefined}
      ><Button type="submit" {inVariant}>{inConfirmLabel}</Button></form
    ></DialogFooter
  ></Dialog
>
