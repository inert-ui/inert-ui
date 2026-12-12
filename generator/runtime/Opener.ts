// Part of inert-ui. The generator copies this file next to the components
// that import it. Edit it here: it is checked and linted here too.
//
// The only effects in the React components. A Dialog or a Popover renders this
// only when `inOpen` or `onInOpenChange` is passed, and reaches it through
// "#opener" in package.json, which gives a Server Component Opener.server.ts
// instead. So nothing here is ever sent for a component that a server
// renders, and no file in the library is marked as a client component.
import { useEffect } from "react";
import { isOpen, setOpen } from "./open.ts";

export interface OpenerProps {
  /** The id of the dialog or the popover. */
  target: string;
  /** What `inOpen` asks for. */
  open?: boolean | undefined;
  /** `onInOpenChange`. */
  onChange?: ((open: boolean) => void) | undefined;
}

/** Renders nothing. Opens or closes the element when `open` changes, and reports when the element does. */
export function Opener({ target, open, onChange }: OpenerProps): null {
  useEffect(() => {
    if (open !== undefined) setOpen(document.getElementById(target), open);
  }, [target, open]);

  // React does not listen for `toggle` on a dialog it took over from the
  // server (19.3), so `onToggle` there is never called. This listens itself.
  useEffect(() => {
    const element = document.getElementById(target);
    if (!onChange || !element) return;
    const heard = (): void => {
      onChange(isOpen(element));
    };
    element.addEventListener("toggle", heard);
    return () => {
      element.removeEventListener("toggle", heard);
    };
  }, [target, onChange]);

  return null;
}
