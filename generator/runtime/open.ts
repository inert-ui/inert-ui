// Part of inert-ui. The generator copies this file next to the components
// that import it. Edit it here: it is checked and linted here too.
//
// What `inOpen` does, in every framework. HTML has no attribute that opens a
// modal dialog, only a method, so this is the one place the library calls
// into the page. It keeps no state: it asks the dialog whether it is open, and
// changes that only where the prop says otherwise.

/** Opens the dialog as a modal, or closes it, unless it is already as asked. */
export function setOpen(dialog: Element | null, open: boolean): void {
  if (!(dialog instanceof HTMLDialogElement) || dialog.open === open) return;
  if (open) dialog.showModal();
  else dialog.close();
}
