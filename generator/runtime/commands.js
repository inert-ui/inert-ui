// Part of inert-ui. The build copies this file into the package.
//
// The optional script. HTML already lets a button run a command on another
// element: `commandfor` names the element and `command` says what to do, and
// the browser knows a few commands itself, such as `show-modal`. A command
// whose name starts with `--` is the page's own: the browser tells the
// element, and does nothing more.
//
// This file answers a handful of those, for what HTML cannot do yet. Each is
// a few lines over a native method. Without the file the markup still loads
// and reads; only these buttons do nothing.
//
// To add one of your own, add a function to `commands`. Or do not use this
// file at all: `element.addEventListener("command", …)` is the platform's.

/** Tells whoever listens that a control was changed by a command, as typing would. */
function changed(control) {
  control.dispatchEvent(new Event("input", { bubbles: true }));
  control.dispatchEvent(new Event("change", { bubbles: true }));
}

/** How long the button that copied says so, in milliseconds. */
const COPIED_FOR = 2000;

export const commands = {
  /**
   * Shows a dialog without making it modal: a Toast that is in the page,
   * closed. HTML has `show-modal`, and no command for this.
   */
  "--in-show"(target) {
    if (target instanceof globalThis.HTMLDialogElement && !target.open) target.show();
  },

  /** Copies the value of a control, or the text of anything else. The button carries `data-copied` for two seconds. */
  async "--in-copy"(target, source) {
    const text = "value" in target ? String(target.value) : (target.textContent ?? "").trim();
    await navigator.clipboard.writeText(text);
    if (!source) return;
    source.setAttribute("data-copied", "");
    setTimeout(() => {
      source.removeAttribute("data-copied");
    }, COPIED_FOR);
  },

  /** Shows a password as text and hides it again. The button says which with `aria-pressed`. */
  "--in-reveal"(target, source) {
    if (!(target instanceof globalThis.HTMLInputElement)) return;
    const shown = target.type === "password";
    target.type = shown ? "text" : "password";
    source?.setAttribute("aria-pressed", String(shown));
  },

  /** One step up on a number, date or range input. */
  "--in-step-up"(target) {
    if (!(target instanceof globalThis.HTMLInputElement)) return;
    target.stepUp();
    changed(target);
  },

  /** One step down. */
  "--in-step-down"(target) {
    if (!(target instanceof globalThis.HTMLInputElement)) return;
    target.stepDown();
    changed(target);
  },

  /** Empties a field and puts the caret in it. */
  "--in-clear"(target) {
    if (!(
      target instanceof globalThis.HTMLInputElement ||
      target instanceof globalThis.HTMLTextAreaElement
    ))
      return;
    target.value = "";
    changed(target);
    target.focus();
  },
};

/**
 * Starts answering the commands, for every button in `root` now and later.
 * Returns a function that stops. A `command` event does not bubble, so it is
 * heard on its way down.
 */
export function listen(root = globalThis.document) {
  const heard = (event) => {
    const run = commands[event.command];
    if (run) void run(event.target, event.source, event);
  };
  root.addEventListener("command", heard, true);
  return () => {
    root.removeEventListener("command", heard, true);
  };
}
