<!-- Each <test-case> is rendered and compared with the markup in html/. -->
<script setup lang="ts">
import {
  Button,
  DialogBody,
  DialogFooter,
  DialogHeader,
  Drawer,
} from "../../../generated/vue/index.ts";
</script>

<template>
  <!-- As a Dialog, a Drawer points its trigger at itself, is named by its
       heading, and turns the Button in its closing form into a submit button. -->
  <test-case name="filters">
    <Drawer id="filters" closedby="any">
      <template #inTrigger><Button id="open-filters">Filters</Button></template>
      <DialogHeader>
        <h2>Filters</h2>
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
          <Button id="filters-close">Close</Button>
        </form>
      </DialogFooter>
    </Drawer>
  </test-case>
  <test-case name="nav">
    <Drawer id="nav" inSide="start">
      <h2>Menu</h2>
      <a href="#drawer">Home</a>
      <form method="dialog">
        <Button id="nav-close">Close</Button>
      </form>
    </Drawer>
  </test-case>
  <test-case name="share">
    <Drawer id="share" inSide="bottom" closedby="any">
      <h2>Share</h2>
      <p>Anyone with the link can view.</p>
      <form method="dialog">
        <Button id="share-done">Done</Button>
      </form>
    </Drawer>
  </test-case>
</template>
