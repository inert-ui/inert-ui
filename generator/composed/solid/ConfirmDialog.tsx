// Part of inert-ui. Written by hand, once per framework: a composed component
// has no single element to describe, so it is not generated. It is built from
// the generated components and held to html/confirm-dialog.html like the rest.
import { children, createUniqueId, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Button } from "./Button.tsx";
import { Dialog, type DialogProps } from "./Dialog.tsx";
import { DialogFooter } from "./DialogFooter.tsx";
import { DialogHeader } from "./DialogHeader.tsx";
import { present } from "./wire.ts";

export interface ConfirmDialogProps extends Omit<DialogProps, "children" | "title"> {
  /** inert-ui: The question the dialog asks, shown as its heading. Required. */
  inTitle: JSX.Element;
  /** inert-ui: A line under the question that explains it. Screen readers read it after the question. */
  inDescription?: JSX.Element;
  /** inert-ui: The text of the button that goes ahead, such as "Delete". Required: say what it does, not "OK". */
  inConfirmLabel: JSX.Element;
  /** inert-ui: The text of the button that backs out. Defaults to "Cancel". */
  inCancelLabel?: JSX.Element;
  /** inert-ui: The look of the button that goes ahead: `primary` or `danger`. Sets `data-variant` on that button. */
  inVariant?: "primary" | "danger" | undefined;
  /** The URL the confirm button sends a form to. Without it, confirming only closes the dialog. */
  action?: JSX.FormHTMLAttributes<HTMLFormElement>["action"];
  /** The method the confirm form is sent with. Defaults to `post`. */
  method?: "post" | "get" | undefined;
  /** inert-ui: Called when the person presses the button that goes ahead. Without `action`, this is the whole action. */
  onInConfirm?: (() => void) | undefined;
  /** inert-ui: Called when the person presses the cancel button. */
  onInCancel?: (() => void) | undefined;
}

/** inert-ui: A Dialog that asks one question and has two buttons. For any other layout, compose a Dialog. Prints `<dialog class="in-dialog" role="alertdialog" closedby="closerequest">`. */
export function ConfirmDialog(props: ConfirmDialogProps): JSX.Element {
  const rest = omit(
    props,
    "inTitle",
    "inDescription",
    "inConfirmLabel",
    "inCancelLabel",
    "inVariant",
    "action",
    "method",
    "onInConfirm",
    "onInCancel",
    "id",
  );
  // An id is not state. It only ties the parts of this component together.
  const generatedId = `in-${createUniqueId()}`;
  const target = () => props.id || generatedId;
  const description = children(() => props.inDescription);
  return (
    <Dialog
      role="alertdialog"
      closedby="closerequest"
      aria-describedby={present(description()) ? `${target()}-description` : undefined}
      {...rest}
      id={target()}
    >
      <DialogHeader>
        <h2>{props.inTitle}</h2>
        <Show when={present(description())}>
          <p id={`${target()}-description`}>{description()}</p>
        </Show>
      </DialogHeader>
      <DialogFooter>
        {/* Nothing is attached unless a callback was passed. */}
        <form
          method="dialog"
          onSubmit={"onInCancel" in props ? () => props.onInCancel?.() : undefined}
        >
          <Button>{props.inCancelLabel ?? "Cancel"}</Button>
        </form>
        {/* With somewhere to send it, the confirm form is sent there. With
            nowhere, it closes the dialog, and onInConfirm is the whole action. */}
        <form
          action={props.action}
          method={props.action === undefined ? "dialog" : (props.method ?? "post")}
          onSubmit={"onInConfirm" in props ? () => props.onInConfirm?.() : undefined}
        >
          <Button type="submit" inVariant={props.inVariant ?? "primary"}>
            {props.inConfirmLabel}
          </Button>
        </form>
      </DialogFooter>
    </Dialog>
  );
}
