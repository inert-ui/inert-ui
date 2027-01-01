// Part of inert-ui. The generator copies this file next to the components
// that import it. Edit it here: it is checked and linted here too.
//
// The only effect in the Vue components. A Dialog or a Popover renders this
// only when `inOpen` is passed, so a component without the prop creates
// nothing. On a server it does nothing: neither hook runs there.
import { defineComponent, onMounted, watch } from "vue";
import { setOpen } from "./open.ts";

export interface OpenerProps {
  /** The id of the dialog or the popover. */
  target: string;
  /** What `inOpen` asks for. */
  open: boolean;
}

/** Renders nothing. Opens or closes the element when `open` changes. */
export const Opener = /* @__PURE__ */ defineComponent(
  (props: OpenerProps) => {
    const follow = (): void => {
      setOpen(document.getElementById(props.target), props.open);
    };
    onMounted(follow);
    // After the page is patched: the element may have been printed by the same change.
    watch(() => [props.target, props.open], follow, { flush: "post" });
    return () => null;
  },
  { name: "InertOpener", props: ["target", "open"] },
);
