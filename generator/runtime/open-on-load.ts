// Part of inert-ui. The generator copies this file next to the components
// that import it. Edit it here: it is checked and linted here too.
//
// The script behind `inOpen` in Astro. An Astro component runs on the server
// only, so it marks the dialog or the popover with `data-open` and this opens
// what is marked. A page gets this script only if it prints one with `inOpen`.
import { setOpen } from "./open.ts";

function openMarked(): void {
  for (const marked of document.querySelectorAll("[data-open]")) setOpen(marked, true);
}

/**
 * Opens everything the server marked. The component's script calls it by
 * name: the package says its JavaScript has no side effects, so a bundler
 * drops a file that is only imported.
 */
export function openOnLoad(): void {
  openMarked();
  // With Astro's client router a new page arrives without a new load.
  document.addEventListener("astro:page-load", openMarked);
}
