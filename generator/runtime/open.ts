// Part of inert-ui. The generator copies this file next to the components
// that import it. Edit it here: it is checked and linted here too.
//
// What `inOpen` does, in every framework. HTML has no attribute that opens a
// modal dialog or a popover, only methods, so this is the one place the
// library calls into the page. It keeps no state: it asks the element whether
// it is open, and changes that only where the prop says otherwise.

/** Whether a dialog, a popover or a details is open, as the browser has it. */
export function isOpen(element: Element | null): boolean {
  if (!element) return false;
  if (element instanceof HTMLDialogElement || element instanceof HTMLDetailsElement) {
    return element.open;
  }
  return element.hasAttribute("popover") && element.matches(":popover-open");
}

/**
 * Opens or closes the element, unless it is already as asked. A dialog opens
 * as a modal; a popover is shown.
 */
export function setOpen(element: Element | null, open: boolean): void {
  if (!(element instanceof HTMLElement) || isOpen(element) === open) return;
  if (element instanceof HTMLDialogElement) {
    if (open) element.showModal();
    else element.close();
  } else if (element.hasAttribute("popover")) {
    if (open) element.showPopover();
    else element.hidePopover();
  }
}
