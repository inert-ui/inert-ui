// Part of inert-ui. The build copies this file into the package.
//
// A shadow root does not see the page's stylesheets, so a web component that
// uses inert-ui markup inside one adopts the library's rules itself. Variables
// do cross into a shadow root: with the library's stylesheet on the page, its
// 40 variables and any theme reach the component with nothing more to do.
import { components, hostTokens } from "./styles.js";

function make(css) {
  // On a server there is nothing to adopt a stylesheet into.
  if (typeof globalThis.CSSStyleSheet === "undefined") return undefined;
  const made = new globalThis.CSSStyleSheet();
  made.replaceSync(css);
  return made;
}

/** Every component's rules, and none of the 40 variables. */
export const sheet = make(components);

/** The 40 variables, set on the component's own element. For a page that does not load inert-ui. */
export const tokens = make(hostTokens);

/** The same two stylesheets as text, for a `<style>` printed on a server. */
export { components as css, hostTokens as tokensCss };

/** Gives a shadow root the library's rules. `{ tokens: true }` adds the variables too. */
export function adopt(root, options) {
  if (!sheet || !tokens) return;
  const wanted = options?.tokens ? [tokens, sheet] : [sheet];
  root.adoptedStyleSheets = [
    ...root.adoptedStyleSheets.filter((s) => !wanted.includes(s)),
    ...wanted,
  ];
}
