// Part of inert-ui. The generator copies this file next to the components
// that import it. Edit it here: it is checked and linted here too.
//
// The one effect in the Solid components. A Dialog creates it only when
// `inOpen` is passed. On the server it does nothing.
import { createEffect } from "solid-js";
import { setOpen } from "./open.ts";

/** Opens or closes the dialog with this id each time `open` changes. */
export function follow(target: () => string, open: () => boolean | undefined): void {
  createEffect(
    () => [target(), open()] as const,
    ([id, wanted]) => {
      if (wanted !== undefined) setOpen(document.getElementById(id), wanted);
    },
  );
}
