<!-- Each <test-case> is rendered and compared with the markup in html/. -->
<script lang="ts">
  import {
    Button,
    DialogBody,
    DialogFooter,
    DialogHeader,
    Drawer,
  } from "../../../generated/svelte/index.ts";
</script>

<!-- As with a Dialog, Svelte's Drawer points its trigger at itself. Its name
     and the submit type of its closing Button are written by hand. -->
<test-case name="filters">
  <Drawer id="filters" closedby="any" aria-labelledby="filters-title">
    {#snippet inTrigger()}<Button id="open-filters">Filters</Button>{/snippet}
    <DialogHeader>
      <h2 id="filters-title">Filters</h2>
      <p>Narrow the list.</p>
    </DialogHeader>
    <DialogBody>
      <label class="in-choice">
        <input class="in-checkbox" type="checkbox" name="active" /> Active only
      </label>
      <div class="tall"></div>
    </DialogBody>
    <DialogFooter>
      <form method="dialog">
        <Button type="submit" id="filters-close">Close</Button>
      </form>
    </DialogFooter>
  </Drawer>
</test-case>
<test-case name="nav">
  <Drawer id="nav" inSide="start" aria-labelledby="nav-title">
    <h2 id="nav-title">Menu</h2>
    <a href="#drawer">Home</a>
    <form method="dialog">
      <Button type="submit" id="nav-close">Close</Button>
    </form>
  </Drawer>
</test-case>
<test-case name="share">
  <Drawer id="share" inSide="bottom" closedby="any" aria-labelledby="share-title">
    <h2 id="share-title">Share</h2>
    <p>Anyone with the link can view.</p>
    <form method="dialog">
      <Button type="submit" id="share-done">Done</Button>
    </form>
  </Drawer>
</test-case>
