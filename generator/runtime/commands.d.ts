// Part of inert-ui. The build copies this file into the package.

/**
 * What a command does: it is given the element the button points at with
 * `commandfor`, the button, and the event.
 */
export type Command = (
  target: Element,
  source: Element | null,
  event: Event,
) => void | Promise<void>;

/**
 * The commands inert-ui answers, by name. Each name starts with `--in-`, as
 * HTML asks of a command that is not the browser's own.
 *
 * - `--in-show`: shows a dialog without making it modal, such as a Toast.
 * - `--in-copy`: copies a control's value, or an element's text.
 * - `--in-reveal`: shows a password as text and hides it again.
 * - `--in-step-up`, `--in-step-down`: one step on a number, date or range input.
 * - `--in-clear`: empties a field and focuses it.
 *
 * Add a function to answer a command of your own: `commands["--archive"] = (target) => …`.
 */
export declare const commands: Record<`--${string}`, Command>;

/**
 * Starts answering the commands for every button in `root`, the document by
 * default. Call it once, in the browser. Returns a function that stops.
 */
export declare function listen(root?: Document | ShadowRoot | Element): () => void;
