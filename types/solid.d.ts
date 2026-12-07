// HTML that Solid's own typings do not know yet. Shipped with the package and
// loaded by `inert-ui/solid`, so raw markup next to our components type-checks.
import "@solidjs/web/jsx-runtime";

declare module "@solidjs/web/jsx-runtime" {
  namespace JSX {
    interface ButtonHTMLAttributes<T> {
      /** The id of a popover to show while this button is hovered or focused. */
      interestfor?: string | undefined;
    }

    interface InputHTMLAttributes<T> {
      /** On a checkbox: draw and announce it as a switch, where the browser has one. */
      switch?: boolean | "" | undefined;
    }

    interface AnchorHTMLAttributes<T> {
      /** The id of a popover to show while this link is hovered or focused. */
      interestfor?: string | undefined;
    }
  }
}
