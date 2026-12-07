// HTML that Svelte's own typings do not know yet. Read by svelte-check here,
// next to the components that use it.
import "svelte/elements";

declare module "svelte/elements" {
  interface HTMLInputAttributes {
    /** On a checkbox: draw and announce it as a switch, where the browser has one. */
    switch?: boolean | "" | undefined | null;
  }
}
