<!--
  Part of inert-ui. Written by hand, once per framework: what an Option prints
  depends on the Select it is in, so it is not generated.
-->
<!--
  @component
  inert-ui: One option of a Select. Takes what `<option>` takes, and content that may hold markup. Prints `<option>`.

  In a Select with `inMultiple` it prints a checkbox row: `<label class="in-choice">` around `<input class="in-checkbox" type="checkbox">`. `value` and `disabled` go to the checkbox, and `selected` ticks it.
-->
<script lang="ts">
  import type { SvelteHTMLElements } from "svelte/elements";
  import { rows } from "./context.ts";

  type Props = SvelteHTMLElements["option"];

  let { value, disabled, selected, class: className, children, ...rest }: Props = $props();
  // The Select says whether it takes several values. This passes a name down. It is not state.
  const row = rows();
</script>

{#if row?.multiple()}<label
    {...rest as SvelteHTMLElements["label"]}
    class={["in-choice", className]}
  ><input
      class="in-checkbox"
      type="checkbox"
      name={row.name()}
      {value}
      {disabled}
      checked={selected}
    />{@render children?.()}</label
  >{:else}<option {...rest} {value} {disabled} {selected} class={className}
    >{@render children?.()}</option
  >{/if}
