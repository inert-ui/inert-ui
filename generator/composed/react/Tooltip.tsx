// Part of inert-ui. Written by hand, once per framework: a trigger given as
// text becomes a Button of ours, which one description cannot say. It is held
// to html/tooltip.html like the rest.
import { cloneElement, useId } from "react";
import type { ComponentProps, ReactElement } from "react";
import { Button } from "./Button.tsx";
import type { AnyElement } from "./elements.ts";
import "../../css/tokens.css";
import "../../css/base.css";
import "../../css/tooltip.css";

export interface TooltipProps extends ComponentProps<"span"> {
  /**
   * inert-ui: The button that opens the tooltip: an element such as a `<Button>`,
   * or text, shown in a small ghost Button. Without it, only the tooltip is
   * printed, for a button elsewhere that points at its `id`.
   */
  inTrigger?: AnyElement | string | undefined;
  /** inert-ui: The accessible name of a text trigger. Give one when the text, such as `?`, does not say what the button is for. */
  inTriggerLabel?: string | undefined;
}

/** inert-ui: A short note anchored above the button that opens it. A click, a tap or Enter opens it in every browser, and hovering or focusing the button does too where the browser has interest invokers. Esc and a click outside close it. Prints `<span class="in-tooltip" popover role="tooltip">`. */
export function Tooltip({
  inTrigger,
  inTriggerLabel,
  id,
  className,
  ...rest
}: TooltipProps): ReactElement {
  // An id is not state: this stays a Server Component.
  const generatedId = useId();
  const target = id ?? generatedId;
  // A click opens it everywhere; hover and focus open it where the browser can.
  const opens = { commandfor: target, command: "show-popover", interestfor: target };
  const trigger =
    typeof inTrigger === "string" ? (
      <Button inVariant="ghost" inSize="sm" aria-label={inTriggerLabel} {...opens}>
        {inTrigger}
      </Button>
    ) : inTrigger ? (
      cloneElement(inTrigger, opens)
    ) : null;
  return (
    <>
      {trigger}
      <span
        popover=""
        role="tooltip"
        {...rest}
        id={trigger ? target : id}
        className={className ? "in-tooltip " + className : "in-tooltip"}
      />
    </>
  );
}
