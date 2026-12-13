// HTML that React's own typings do not know yet. Shipped with the package and
// loaded by `inert-ui/react`, so raw markup next to our components type-checks.
//
// React passes an attribute it does not know straight to the DOM when it is
// written in lower case, which is why these are spelled as HTML spells them.
//
// It also lets `style` take the library's CSS variables, so a token can be
// set on one element without a cast.
import "react";

declare module "react" {
  interface ButtonHTMLAttributes<T> {
    /** The id of the element this button acts on. */
    commandfor?: string | undefined;
    /** What to do to it: `show-modal`, `close`, `toggle-popover` and so on. */
    command?: string | undefined;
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

  interface CSSProperties {
    /**
     * One of the library's CSS variables, set on this element and on what is
     * inside it: `--in-accent`, `--in-gap`, `--in-grid-min`.
     */
    [variable: `--in-${string}`]: string | number | undefined;
  }

  namespace JSX {
    interface IntrinsicElements {
      /** Inside a select's button: shows a copy of the chosen option. */
      selectedcontent: DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement>;
    }
  }
}
