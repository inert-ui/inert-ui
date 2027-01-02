// Part of inert-ui. Written by hand, once per framework: a composed component
// has no single element to describe, so it is not generated. It is built from
// the generated components and held to html/confirm-dialog.html like the rest.
import { defineComponent, h, useId } from "vue";
import type { SlotsType, VNode } from "vue";
import { Button } from "./Button.ts";
import { Dialog, type DialogProps } from "./Dialog.ts";
import { DialogFooter } from "./DialogFooter.ts";
import { DialogHeader } from "./DialogHeader.ts";
import { content, list, ours, present } from "./vnodes.ts";

export interface ConfirmDialogProps extends Omit<DialogProps, "inTitle" | "inDescription"> {
  /** inert-ui: The question the dialog asks, shown as its heading. Required, here or as a slot of the same name. */
  inTitle?: string | number | undefined;
  /** inert-ui: A line under the question that explains it. Screen readers read it after the question. A slot of the same name takes markup. */
  inDescription?: string | number | undefined;
  /** inert-ui: The text of the button that goes ahead, such as "Delete". Required: say what it does, not "OK". */
  inConfirmLabel?: string | number | undefined;
  /** inert-ui: The text of the button that backs out. Defaults to "Cancel". */
  inCancelLabel?: string | number | undefined;
  /** inert-ui: The look of the button that goes ahead: `primary` or `danger`. Sets `data-variant` on that button. */
  inVariant?: "primary" | "danger" | undefined;
  /** The URL the confirm button sends a form to. Without it, confirming only closes the dialog. */
  action?: string | undefined;
  /** The method the confirm form is sent with. Defaults to `post`. */
  method?: "post" | "get" | undefined;
  /** inert-ui: Called when the person presses the button that goes ahead. Without `action`, this is the whole action. */
  onInConfirm?: (() => void) | undefined;
  /** inert-ui: Called when the person presses the cancel button. */
  onInCancel?: (() => void) | undefined;
}

export interface ConfirmDialogSlots {
  /** inert-ui: The element that opens the dialog, such as a `<Button>`. No `id` or `commandfor` is needed. */
  inTrigger?: () => VNode[];
  /** inert-ui: The question the dialog asks, as markup. */
  inTitle?: () => VNode[];
  /** inert-ui: A line under the question that explains it, as markup. */
  inDescription?: () => VNode[];
  /** inert-ui: The text of the button that goes ahead, as markup. */
  inConfirmLabel?: () => VNode[];
  /** inert-ui: The text of the button that backs out, as markup. */
  inCancelLabel?: () => VNode[];
}

/** inert-ui: A Dialog that asks one question and has two buttons. For any other layout, compose a Dialog. Prints `<dialog class="in-dialog" role="alertdialog" closedby="closerequest">`. */
export const ConfirmDialog = /* @__PURE__ */ ours(
  defineComponent(
    (props: ConfirmDialogProps, { attrs, slots }) => {
      // An id is not state. It only ties the parts of this component together.
      const generatedId = useId();
      return () => {
        const target = typeof attrs.id === "string" ? attrs.id : generatedId;
        const inDescription = content(slots, props, "inDescription");
        const described = present(inDescription);
        const inCancelLabel = content(slots, props, "inCancelLabel");
        const { onInConfirm, onInCancel } = props;
        // What is not ours is the Dialog's: `inOpen`, `inBackdrop`, and every attribute.
        return h(
          Dialog,
          {
            role: "alertdialog",
            closedby: "closerequest",
            "aria-describedby": described ? `${target}-description` : undefined,
            ...attrs,
            id: target,
          },
          {
            ...(slots.inTrigger ? { inTrigger: slots.inTrigger } : {}),
            default: () => [
              h(DialogHeader, null, () =>
                list(
                  h("h2", null, content(slots, props, "inTitle")),
                  described ? h("p", { id: `${target}-description` }, inDescription) : undefined,
                ),
              ),
              h(DialogFooter, null, () => [
                h(
                  "form",
                  { method: "dialog", onSubmit: onInCancel ? () => onInCancel() : undefined },
                  h(Button, { type: "submit" }, () =>
                    present(inCancelLabel) ? inCancelLabel : "Cancel",
                  ),
                ),
                // With somewhere to send it, the confirm form is sent there. With
                // nowhere, it closes the dialog, and `onInConfirm` is the whole action.
                h(
                  "form",
                  {
                    action: props.action,
                    method: props.action === undefined ? "dialog" : (props.method ?? "post"),
                    onSubmit: onInConfirm ? () => onInConfirm() : undefined,
                  },
                  h(Button, { type: "submit", inVariant: props.inVariant ?? "primary" }, () =>
                    content(slots, props, "inConfirmLabel"),
                  ),
                ),
              ]),
            ],
          },
        );
      };
    },
    {
      name: "ConfirmDialog",
      inheritAttrs: false,
      slots: Object as SlotsType<ConfirmDialogSlots>,
      props: [
        "inTitle",
        "inDescription",
        "inConfirmLabel",
        "inCancelLabel",
        "inVariant",
        "action",
        "method",
        "onInConfirm",
        "onInCancel",
      ],
    },
  ),
);
