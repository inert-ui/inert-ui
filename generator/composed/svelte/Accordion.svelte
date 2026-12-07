<!--
  Part of inert-ui. Written by hand, once per framework: with `inItems` it
  prints its Details itself, which one description cannot say. It is held to
  html/accordion.html like the rest.
-->
<!--
  @component
  inert-ui: A stack of Details with a line between them. Give `inItems` the questions, or write the Details inside it. Prints `<div class="in-accordion">`.
-->
<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { SvelteHTMLElements } from "svelte/elements";

  /** One question of an Accordion. Any other key is an attribute of its `<details>`, such as `open`. */
  export interface AccordionItem
    extends Omit<SvelteHTMLElements["details"], "content" | "children"> {
    /** The line that is always shown and opens the rest: text, or a snippet. */
    summary: string | Snippet;
    /** The content shown when the question is open: text, or a snippet. */
    content: string | Snippet;
  }
</script>

<script lang="ts">
  import "../../css/tokens.css";
  import "../../css/base.css";
  import "../../css/accordion.css";
  import "../../css/details.css";

  type Props = Omit<SvelteHTMLElements["div"], "children"> &
    (
      | {
          /** inert-ui: The questions, in place of children, each as `{ summary, content }`. Any other key, such as `open`, is an attribute of that question's `<details>`. */
          inItems: readonly AccordionItem[];
          /** inert-ui: Whether only one question can be open at a time. Works with `inItems`. */
          inExclusive?: boolean | undefined;
          children?: never;
        }
      | {
          inItems?: undefined;
          inExclusive?: undefined;
          /** The Details of the accordion, written by hand. */
          children?: Snippet;
        }
    );

  let { inItems, inExclusive, class: className, children, ...rest }: Props = $props();

  // An id is not state. It only ties the questions together.
  const generatedId = $props.id();
  const name = $derived(inExclusive ? (rest.id ?? generatedId) : undefined);

  /** A question's own attributes, once what it shows is taken out. */
  const itemAttrs = (item: AccordionItem) => {
    const { summary, content, class: own, ...attrs } = item;
    void [summary, content, own];
    return attrs;
  };
</script>

{#snippet show(value: string | Snippet)}{#if typeof value === "function"}{@render value()}{:else}{value}{/if}{/snippet}

<div
  {...rest}
  class={["in-accordion", className]}
>{#if inItems}{#each inItems as item, index (index)}<details {name} {...itemAttrs(item)} class={["in-details", item.class]}><summary>{@render show(item.summary)}</summary><div class="in-details-content">{@render show(item.content)}</div></details>{/each}{:else}{@render children?.()}{/if}</div>
