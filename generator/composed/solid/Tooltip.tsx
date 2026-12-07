// Part of inert-ui. Written by hand, once per framework: a trigger given as
// text becomes a Button of ours, which one description cannot say. It is held
// to html/tooltip.html like the rest.
import { children, createMemo, createUniqueId, omit, Show } from "solid-js";
import type { ComponentProps, JSX } from "@solidjs/web";
import { Button } from "./Button.tsx";
import { present, wire } from "./wire.ts";
import "../../css/tokens.css";
import "../../css/base.css";
import "../../css/tooltip.css";

export interface TooltipProps extends ComponentProps<"span"> {
  /**
   * inert-ui: The button that opens the tooltip: an element such as a `<Button>`,
   * or text, shown in a small ghost Button. Without it, only the tooltip is
   * printed, for a button elsewhere that points at its `id`.
   */
  inTrigger?: JSX.Element;
  /** inert-ui: The accessible name of a text trigger. Give one when the text, such as `?`, does not say what the button is for. */
  inTriggerLabel?: string | undefined;
}

/** inert-ui: A short note anchored above the button that opens it. A click, a tap or Enter opens it in every browser, and hovering or focusing the button does too where the browser has interest invokers. Esc and a click outside close it. Prints `<span class="in-tooltip" popover role="tooltip">`. */
export function Tooltip(props: TooltipProps): JSX.Element {
  const rest = omit(props, "inTrigger", "inTriggerLabel", "id", "class", "children");
  // An id is not state. It only ties the parts of this component together.
  const generatedId = `in-${createUniqueId()}`;
  const target = () => props.id || generatedId;
  // A click opens it everywhere; hover and focus open it where the browser can.
  const opens = () => ({ commandfor: target(), command: "show-popover", interestfor: target() });
  const text = () => (typeof props.inTrigger === "string" ? props.inTrigger : undefined);
  const element = children(() =>
    typeof props.inTrigger === "string" ? undefined : props.inTrigger,
  );
  const wired = createMemo(() => wire(element(), opens()));
  return (
    <>
      <Show when={text()} fallback={wired()}>
        <Button inVariant="ghost" inSize="sm" aria-label={props.inTriggerLabel} {...opens()}>
          {text()}
        </Button>
      </Show>
      <span
        popover=""
        role="tooltip"
        {...rest}
        id={present(props.inTrigger) ? target() : props.id}
        class={["in-tooltip", props.class]}
      >
        {props.children}
      </span>
    </>
  );
}
