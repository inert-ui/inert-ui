<!--
  Part of inert-ui. Written by hand, once per framework: a trigger given as
  text becomes a Button of ours, which one description cannot say. It is held
  to html/tooltip.html like the rest.
-->
<!--
  @component
  inert-ui: A short note anchored above the button that opens it. A click, a tap or Enter opens it in every browser, and hovering or focusing the button does too where the browser has interest invokers. Esc and a click outside close it. Prints `<span class="in-tooltip" popover role="tooltip">`.
-->
<script lang="ts">
  import type { Snippet } from "svelte";
  import type { SvelteHTMLElements } from "svelte/elements";
  import Button from "./Button.svelte";
  import Trigger from "./Trigger.svelte";
  import type { Attrs } from "./context.ts";
  import "../../css/tokens.css";
  import "../../css/base.css";
  import "../../css/tooltip.css";

  type Native = SvelteHTMLElements["span"];
  interface Props extends Native {
    /**
     * inert-ui: The button that opens the tooltip: a snippet, or text, shown in a
     * small ghost Button. Our components inside a snippet are wired for you;
     * spread the snippet's argument on any other element.
     */
    inTrigger?: string | Snippet<[Attrs]> | undefined;
    /** inert-ui: The accessible name of a text trigger. Give one when the text, such as `?`, does not say what the button is for. */
    inTriggerLabel?: string | undefined;
  }

  let { inTrigger, inTriggerLabel, id, class: className, children, ...rest }: Props = $props();
  // An id is not state. It only ties the parts of this component together.
  const generatedId = $props.id();
  const target = $derived(id ?? generatedId);
  // A click opens it everywhere; hover and focus open it where the browser can.
  const opens = $derived({ commandfor: target, command: "show-popover", interestfor: target });
</script>

{#if typeof inTrigger === "string"}<Button inVariant="ghost" inSize="sm" aria-label={inTriggerLabel} {...opens}>{inTrigger}</Button>{:else if inTrigger}<Trigger attrs={opens} content={inTrigger} />{/if}<span
  popover=""
  role="tooltip"
  {...rest}
  id={inTrigger ? target : id}
  class={["in-tooltip", className]}
>{@render children?.()}</span>
