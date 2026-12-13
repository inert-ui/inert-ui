<script lang="ts">
  // The one line this app is here to test.
  import {
    Button,
    ConfirmDialog,
    Details,
    Dialog,
    Field,
    Input,
    Menu,
    MenuItem,
    MenuLink,
    NumberField,
    Option,
    Popover,
    Rating,
    Select,
    Switch,
    Tab,
    TabPanel,
    Tabs,
  } from "inert-ui/svelte";

  // The app holds state. The components do not: each callback hands back a value.
  let plan = $state("none");
  let name = $state("");
  let alerts = $state(false);
  let events = $state<string[]>([]);
  let archived = $state(false);
  let tags = $state<string[]>(["html"]);
  let error = $state<string>();
  let again = $state(false);
  let notice = $state(false);
  let hint = $state(false);
  let tab = $state("one");
  let stars = $state("4");
  let more = $state(false);
  let late = $state(false);
  let leaving = $state(false);
  // Open from the start, when the address asks. The page is built ahead of
  // time, so only the browser knows the address.
  const welcome = typeof location !== "undefined" && location.search === "?welcome";
</script>

<main>
  <!-- A Svelte Dialog cannot see its heading or its buttons: the name and the
       submit type are written by hand. -->
  <Dialog aria-labelledby="delete-title">
    {#snippet inTrigger()}<Button inVariant="danger">Delete project</Button>{/snippet}
    <h2 id="delete-title">Delete this project?</h2>
    <p>This can't be undone.</p>
    <form method="dialog">
      <Button type="submit">Cancel</Button>
    </form>
  </Dialog>

  <!-- With `action="/archive"` in place of the callback, this is a server's. -->
  <ConfirmDialog
    inTitle="Archive this project?"
    inDescription="You can bring it back later."
    inConfirmLabel="Archive"
    onInConfirm={() => (archived = true)}
  >
    {#snippet inTrigger()}<Button>Archive project</Button>{/snippet}
  </ConfirmDialog>

  <!-- A plain element as the trigger is handed the attributes. -->
  <Menu>
    {#snippet inTrigger(attrs)}<button {...attrs} class="in-button" type="button">
        Options
      </button>{/snippet}
    <MenuLink href="#settings">Settings</MenuLink>
    <MenuItem inVariant="danger">Delete</MenuItem>
  </Menu>

  <form action="/submitted">
    <Field inLabel="Name" inHint="As it appears on your card." inError={error}>
      <Input name="name" required onInValueChange={(value) => (name = value)} />
    </Field>
    <Field inLabel="Plan">
      <Select
        name="plan"
        onchange={() => events.push("native")}
        onInValueChange={(value) => {
          events.push("value");
          plan = value;
        }}
      >
        <Option value="free">Free</Option>
        <Option value="pro">Pro <small>For teams</small></Option>
      </Select>
    </Field>
    <!-- The same Select, taking several values: one more prop, and the text
         for the closed control. -->
    <Field inLabel="Tags" inHint="As many as you like.">
      <Select
        name="tags"
        inMultiple
        inLabel="Choose tags"
        onInValueChange={(values) => (tags = values)}
      >
        <Option value="css">CSS</Option>
        <Option value="html" selected>HTML</Option>
        <Option value="js">JavaScript <small>Optional</small></Option>
      </Select>
    </Field>
    <label>
      <Switch name="alerts" onInCheckedChange={(checked) => (alerts = checked)} /> Email alerts
    </label>
    <Button type="submit" inVariant="primary">Save</Button>
  </form>

  <button type="button" id="fail" onclick={() => (error = "That name is taken.")}>Fail</button>
  <button type="button" id="pass" onclick={() => (error = undefined)}>Pass</button>

  <!-- A trigger that comes and goes: the one put in its place is wired too. -->
  <button type="button" id="swap" onclick={() => (again = !again)}>Swap</button>
  <Dialog aria-label="Swapped">
    {#snippet inTrigger()}
      {#if again}<Button id="second">Second</Button>{:else}<Button id="first">First</Button>{/if}
    {/snippet}
    Hello
  </Dialog>

  <!-- Where the menu's link goes. SvelteKit checks that a link's target exists. -->
  <span id="settings"></span>

  <!-- Opened and closed by the app's own state. The browser can still close
       it, and the callback keeps the state in step. -->
  <Button onclick={() => (notice = true)}>Show notice</Button>
  <Dialog inOpen={notice} onInOpenChange={(open) => (notice = open)} inTitle="Notice">
    <p>Your changes are saved.</p>
    <Button onclick={() => (notice = false)}>Dismiss</Button>
  </Dialog>

  <Dialog inOpen={welcome} inTitle="Welcome">
    <form method="dialog">
      <Button type="submit">Start</Button>
    </form>
  </Dialog>

  <!-- In the page only while it is wanted: mounted means open. -->
  <Button onclick={() => (late = true)}>Mount open</Button>
  {#if late}
    <Dialog inOpen onInOpenChange={(open) => (late = open)} inTitle="Mounted open">
      <form method="dialog">
        <Button type="submit">Done</Button>
      </form>
      <Button onclick={() => (late = false)}>Remove</Button>
    </Dialog>
  {/if}

  <!-- A ConfirmDialog takes the same two props. -->
  <Button onclick={() => (leaving = true)}>Leave</Button>
  <ConfirmDialog
    inOpen={leaving}
    onInOpenChange={(open) => (leaving = open)}
    inTitle="Leave without saving?"
    inConfirmLabel="Leave anyway"
  />

  <output id="leaving">{String(leaving)}</output>
  <output id="late">{String(late)}</output>
  <!-- A popover takes the same two props as a dialog. -->
  <Button onclick={() => (hint = true)}>Show hint</Button>
  <Popover inOpen={hint} onInOpenChange={(open) => (hint = open)} id="hint-popover">
    <p>Opened by the app's state.</p>
    <Button onclick={() => (hint = false)}>Got it</Button>
  </Popover>

  <!-- A group hears the control inside it. -->
  <Tabs onInValueChange={(value) => (tab = value)}>
    <Tab name="tab" value="one" checked inLabel="One" />
    <TabPanel>First panel</TabPanel>
    <Tab name="tab" value="two" inLabel="Two" />
    <TabPanel>Second panel</TabPanel>
  </Tabs>

  <!-- A range input drawn as stars: its callback gets the value as it is set. -->
  <Rating value="4" aria-label="Stars" onInValueChange={(value) => (stars = value)} />

  <!-- The field prints the two buttons and points them at the input it holds. -->
  <NumberField inDecrease="One place fewer" inIncrease="One place more">
    <Input type="number" value="2" min="1" aria-label="Places" />
  </NumberField>

  <Details inSummary="More about this" onInOpenChange={(open) => (more = open)}>
    <p>The rest.</p>
  </Details>

  <output id="hint">{String(hint)}</output>
  <output id="tab">{tab}</output>
  <output id="stars">{stars}</output>
  <output id="disclosed">{String(more)}</output>
  <output id="notice">{String(notice)}</output>
  <output id="name">{name}</output>
  <output id="plan">{plan}</output>
  <output id="alerts">{String(alerts)}</output>
  <output id="events">{events.join(",")}</output>
  <output id="archived">{String(archived)}</output>
  <output id="tags">{tags.join(",")}</output>
</main>
