<!-- Each <test-case> is rendered and compared with the markup in html/. -->
<script lang="ts">
  import {
    Button,
    ConfirmDialog,
    Dialog,
    DialogBody,
    DialogFooter,
    DialogHeader,
    Field,
    Input,
  } from "../../../generated/svelte/index.ts";
</script>

<!-- A Svelte Dialog points its trigger at itself. It cannot see its heading or
     its buttons, so the name and the submit types are written by hand. -->
<test-case name="wired">
  <Dialog id="delete" aria-labelledby="delete-title">
    {#snippet inTrigger()}<Button inVariant="danger" id="open-delete">
        Delete project
      </Button>{/snippet}
    <h2 id="delete-title">Delete this project?</h2>
    <p>This can't be undone.</p>
    <form method="dialog">
      <Button type="submit" id="delete-cancel">Cancel</Button>
      <Button type="submit" inVariant="danger" value="delete">Delete</Button>
    </form>
  </Dialog>
</test-case>

<!-- Whatever is ours in the trigger opens the dialog. What is inside the
     dialog does not. -->
<test-case name="inside">
  <Dialog id="two">
    {#snippet inTrigger()}<Button>Open</Button>{/snippet}
    <Button>Inside, and not a trigger</Button>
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
          <Input name="name" value="Vlad" required />
        </Field>
      </form>
    </DialogBody>
    <DialogFooter>
      <form method="dialog">
        <Button type="submit" id="edit-cancel">Cancel</Button>
      </form>
      <Button type="submit" inVariant="primary" id="edit-save" form="edit-form">Save</Button>
    </DialogFooter>
  </Dialog>
</test-case>

<test-case name="no-id">
  <Dialog>
    {#snippet inTrigger()}<Button>Open</Button>{/snippet}Hello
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
  <Dialog id="later" inOpen={false} onInOpenChange={() => undefined}>Hello</Dialog>
</test-case>
<test-case name="open-no-id">
  <Dialog inOpen>Hello</Dialog>
</test-case>
<test-case name="heard">
  <Dialog onInOpenChange={() => undefined}>Hello</Dialog>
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
    {#snippet inTrigger()}<Button inVariant="danger" id="open-remove">
        Delete project
      </Button>{/snippet}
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

<!-- In Svelte a hand-written header does not name the dialog; inTitle does. -->
<test-case name="header-by-hand">
  <Dialog id="hand"><DialogHeader><h2>Hi</h2></DialogHeader></Dialog>
</test-case>
<test-case name="named">
  <Dialog id="named" aria-label="Mine" inTitle="Title" />
</test-case>
