<!-- Each <test-case> is rendered and compared with the markup in html/. -->
<script setup lang="ts">
import {
  Button,
  Card,
  ConfirmDialog,
  Dialog,
  DialogBody,
  DialogFooter,
  DialogHeader,
  Field,
  Input,
} from "../../../generated/vue/index.ts";
import Footer from "./Footer.vue";

const heard = (): void => undefined;
</script>

<template>
  <!-- A Dialog points its trigger at itself, is named by its first heading, and
       turns a Button in its closing form into a submit button. -->
  <test-case name="wired">
    <Dialog id="delete">
      <template #inTrigger>
        <Button inVariant="danger" id="open-delete">Delete project</Button>
      </template>
      <h2>Delete this project?</h2>
      <p>This can't be undone.</p>
      <form method="dialog">
        <Button id="delete-cancel">Cancel</Button>
        <Button inVariant="danger" value="delete">Delete</Button>
      </form>
    </Dialog>
  </test-case>

  <!-- Only what is in the slot opens the dialog. What is inside the dialog does not. -->
  <test-case name="inside">
    <Dialog id="two">
      <template #inTrigger><Button>Open</Button></template>
      <Button>Inside, and not a trigger</Button>
    </Dialog>
  </test-case>

  <!-- A plain element in the slot is pointed at the dialog too, and what it says itself is kept. -->
  <test-case name="plain-trigger">
    <Dialog id="plain">
      <template #inTrigger>
        <button class="in-button" type="button" command="request-close">Open</button>
      </template>
      Hello
    </Dialog>
  </test-case>

  <!-- The first element in the slot is the trigger, also under a v-if. -->
  <test-case name="conditional-trigger">
    <Dialog id="maybe">
      <template #inTrigger>
        <Button v-if="false">Never</Button>
        <Button v-else>Open</Button>
      </template>
      Hello
    </Dialog>
  </test-case>

  <test-case name="parts">
    <Dialog
      id="edit"
      closedby="any"
      inTitle="Edit profile"
      inDescription="Shown on your public page."
    >
      <DialogBody>
        <form id="edit-form" action="/dialog">
          <Field inLabel="Display name">
            <Input id="display-name" name="name" value="Vlad" required />
          </Field>
        </form>
      </DialogBody>
      <DialogFooter>
        <form method="dialog">
          <Button id="edit-cancel">Cancel</Button>
        </form>
        <Button type="submit" inVariant="primary" id="edit-save" form="edit-form">Save</Button>
      </DialogFooter>
    </Dialog>
  </test-case>

  <!-- The title and the description may be markup: a slot of the same name. -->
  <test-case name="title-slot">
    <Dialog id="rich">
      <template #inTitle>Edit <em>profile</em></template>
      Hello
    </Dialog>
  </test-case>

  <test-case name="no-id">
    <Dialog>
      <template #inTrigger><Button>Open</Button></template>
      Hello
    </Dialog>
  </test-case>
  <test-case name="alone">
    <Dialog>Hello</Dialog>
  </test-case>

  <!-- inOpen adds no markup: the server sends the dialog closed, with an id. -->
  <test-case name="open">
    <Dialog id="welcome" inOpen>Hello</Dialog>
  </test-case>
  <test-case name="closed">
    <Dialog id="later" :inOpen="false" @in-open-change="heard">Hello</Dialog>
  </test-case>
  <test-case name="open-no-id">
    <Dialog inOpen>Hello</Dialog>
  </test-case>
  <test-case name="heard">
    <Dialog @in-open-change="heard">Hello</Dialog>
  </test-case>
  <test-case name="confirm-open">
    <ConfirmDialog id="sure" inTitle="Delete?" inConfirmLabel="Delete" inOpen />
  </test-case>
  <test-case name="confirm-closed">
    <ConfirmDialog id="sure-too" inTitle="Delete?" inConfirmLabel="Delete" />
  </test-case>

  <test-case name="confirm-sends">
    <ConfirmDialog
      id="remove"
      inTitle="Delete this project?"
      inDescription="This can't be undone."
      inConfirmLabel="Delete"
      inVariant="danger"
      action="/confirm-dialog?removed=1"
    >
      <template #inTrigger>
        <Button inVariant="danger" id="open-remove">Delete project</Button>
      </template>
    </ConfirmDialog>
  </test-case>

  <test-case name="confirm-closes">
    <ConfirmDialog
      id="archive"
      inTitle="Archive this project?"
      inConfirmLabel="Archive"
      inCancelLabel="Not now"
    />
  </test-case>

  <!-- A heading inside a component of ours names the dialog, as one written straight inside does. -->
  <test-case name="header-by-hand">
    <Dialog id="hand">
      <DialogHeader><h2>Hi</h2></DialogHeader>
    </Dialog>
  </test-case>
  <test-case name="named">
    <Dialog id="named" aria-label="Mine" inTitle="Title" />
  </test-case>
  <test-case name="own-heading-id">
    <Dialog><h3 id="mine">Hi</h3></Dialog>
  </test-case>

  <!-- A Button keeps a type the consumer wrote, and is adopted through our own
       components, at any depth. One outside a closing form is left alone. -->
  <test-case name="adopts">
    <Dialog id="deep">
      <Card>
        <form method="dialog">
          <div><Button id="a">Close</Button></div>
          <Button id="b" type="button">Stay</Button>
        </form>
        <form><Button id="c">Other</Button></form>
      </Card>
    </Dialog>
  </test-case>

  <!-- What is written inside a component of the consumer's is that component's:
       the Dialog does not see it, so the type is written by hand there. -->
  <test-case name="theirs">
    <Dialog id="far" aria-label="Far">
      <Footer />
    </Dialog>
  </test-case>
</template>
