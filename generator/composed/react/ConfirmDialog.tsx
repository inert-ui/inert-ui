// Part of inert-ui. Written by hand, once per framework: a composed component
// has no single element to describe, so it is not generated. It is built from
// the generated components and held to html/confirm-dialog.html like the rest.
import { useId } from "react";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { Button } from "./Button.tsx";
import { Dialog, type DialogProps } from "./Dialog.tsx";
import { DialogFooter } from "./DialogFooter.tsx";
import { DialogHeader } from "./DialogHeader.tsx";
import { present } from "./elements.ts";

export interface ConfirmDialogProps extends Omit<DialogProps, "children" | "title"> {
  /** inert-ui: The question the dialog asks, shown as its heading. Required. */
  inTitle: ReactNode;
  /** inert-ui: A line under the question that explains it. Screen readers read it after the question. */
  inDescription?: ReactNode;
  /** inert-ui: The text of the button that goes ahead, such as "Delete". Required: say what it does, not "OK". */
  inConfirmLabel: ReactNode;
  /** inert-ui: The text of the button that backs out. Defaults to "Cancel". */
  inCancelLabel?: ReactNode;
  /** inert-ui: The look of the button that goes ahead: `primary` or `danger`. Sets `data-variant` on that button. */
  inVariant?: "primary" | "danger" | undefined;
  /** The URL or server action the confirm button sends a form to. Without it, confirming only closes the dialog. */
  action?: ComponentProps<"form">["action"];
  /** The method the confirm form is sent with. Defaults to `post`. */
  method?: "post" | "get" | undefined;
  /** inert-ui: Called when the person presses the button that goes ahead. Without `action`, this is the whole action. */
  onInConfirm?: (() => void) | undefined;
  /** inert-ui: Called when the person presses the cancel button. */
  onInCancel?: (() => void) | undefined;
}

/** inert-ui: A Dialog that asks one question and has two buttons. For any other layout, compose a Dialog. Prints `<dialog class="in-dialog" role="alertdialog" closedby="closerequest">`. */
export function ConfirmDialog({
  inTitle,
  inDescription,
  inConfirmLabel,
  inCancelLabel = "Cancel",
  inVariant = "primary",
  action,
  method,
  onInConfirm,
  onInCancel,
  id,
  ...rest
}: ConfirmDialogProps): ReactElement {
  // An id is not state: this stays a Server Component.
  const generatedId = useId();
  const target = id ?? generatedId;
  const described = present(inDescription);
  // With somewhere to send it, the confirm form is sent there. With nowhere, it
  // closes the dialog, and `onInConfirm` is the whole action. React sets the
  // method itself when the action is a function.
  const sent = typeof action === "function" ? undefined : (method ?? "post");
  return (
    <Dialog
      role="alertdialog"
      closedby="closerequest"
      aria-describedby={described ? `${target}-description` : undefined}
      {...rest}
      id={target}
    >
      <DialogHeader>
        <h2>{inTitle}</h2>
        {described ? <p id={`${target}-description`}>{inDescription}</p> : null}
      </DialogHeader>
      <DialogFooter>
        <form
          method="dialog"
          onSubmit={
            onInCancel
              ? () => {
                  onInCancel();
                }
              : undefined
          }
        >
          <Button>{inCancelLabel}</Button>
        </form>
        <form
          action={action}
          method={action === undefined ? "dialog" : sent}
          onSubmit={
            onInConfirm
              ? () => {
                  onInConfirm();
                }
              : undefined
          }
        >
          <Button type="submit" inVariant={inVariant}>
            {inConfirmLabel}
          </Button>
        </form>
      </DialogFooter>
    </Dialog>
  );
}
