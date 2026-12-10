// The browser puts the caret at the start of a field it focuses for
// `autofocus`, and htmx focuses the same way after a swap. Someone who is
// about to edit a value expects to carry on from its end.
//
// Only the first focus of a field is touched: that is the one `autofocus`
// caused. After it, a click and the Tab key place the caret as they always do.
const seen = new WeakSet<Element>();

function toEnd(field: Element | null): void {
  if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) return;
  if (seen.has(field)) return;
  seen.add(field);
  if (!field.autofocus || !field.value) return;
  // A value that changes takes the caret to its end. It works for every type
  // of field; an email field has no setSelectionRange().
  const value = field.value;
  field.value = "";
  field.value = value;
}

document.addEventListener("focusin", (event) => {
  toEnd(event.target instanceof Element ? event.target : null);
});
// The page's own `autofocus` may have happened before this script ran.
toEnd(document.activeElement);
