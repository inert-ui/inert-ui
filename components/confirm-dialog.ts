import { component } from "./describe.ts";
import * as standards from "./standards.ts";

export default component({
  name: "ConfirmDialog",
  standards: standards.confirmDialog,
  kind: "composed",
  summary:
    "A Dialog that asks one question and has two buttons. Give it `action` and confirming sends a form there; give it `onInConfirm` instead and confirming closes the dialog and calls you. A click outside does not close it: it wants an answer. For any other layout, compose a Dialog.",
  element: "dialog",
  class: "in-dialog",
  css: "dialog.css",
  attrs: { role: "alertdialog", closedby: "closerequest" },
  composed: {
    props: {
      inTitle: "The question the dialog asks, shown as its heading. Required.",
      inDescription:
        "A line under the question that explains it. Screen readers read it after the question.",
      inConfirmLabel:
        'The text of the button that goes ahead, such as "Delete". Required: say what it does, not "OK".',
      inCancelLabel: 'The text of the button that backs out. Defaults to "Cancel".',
      inVariant: "The look of the button that goes ahead: `primary` or `danger`.",
      inTrigger:
        "The element that opens the dialog, such as a `<Button>`. No `id` or `commandfor` is needed.",
      inOpen:
        "Whether the dialog is open, as a modal. Needs JavaScript: without it the dialog stays closed.",
      onInOpenChange:
        "Called with `true` when the dialog opens and `false` when it closes, however that happened.",
      onInConfirm:
        "Called when the person presses the button that goes ahead. Without `action`, this is the whole action.",
      onInCancel: "Called when the person presses the cancel button.",
    },
  },
});
