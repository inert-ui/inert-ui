<!--
  Part of inert-ui. The generator copies this file next to the components that
  import it. Edit it here.

  Renders the element that opens a Dialog, a Popover or a Menu. The attributes
  that point it at its target are offered to the first of our components
  inside, and handed to the snippet for a plain element.
-->
<script lang="ts">
  import type { Snippet } from "svelte";
  import { offer, type Attrs } from "./context.ts";

  let { attrs, content }: { attrs: Attrs; content: Snippet<[Attrs]> } = $props();
  offer("trigger", () => attrs);
</script>

{@render content(attrs)}
