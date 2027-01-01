// HTML that Vue's own typings do not know yet. Shipped with the package and
// loaded by `inert-ui/vue`, so raw markup next to our components type-checks
// in a template and in a render function.
import "vue";

declare module "vue" {
  interface HTMLAttributes {
    /** Makes the element a popover: it is hidden until something shows it, and Esc or a click outside closes it. */
    popover?: "" | "auto" | "manual" | "hint" | undefined;
  }

  interface ButtonHTMLAttributes {
    /** The id of the element this button acts on. */
    commandfor?: string | undefined;
    /** What to do to it: `show-modal`, `close`, `toggle-popover` and so on. */
    command?: string | undefined;
    /** The id of a popover to show while this button is hovered or focused. */
    interestfor?: string | undefined;
  }

  interface InputHTMLAttributes {
    /** On a checkbox: draw and announce it as a switch, where the browser has one. */
    switch?: boolean | "" | undefined;
  }

  interface AnchorHTMLAttributes {
    /** The id of a popover to show while this link is hovered or focused. */
    interestfor?: string | undefined;
  }
}
