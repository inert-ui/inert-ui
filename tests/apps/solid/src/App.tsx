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
} from "inert-ui/solid";
import { createSignal, Show } from "solid-js";

export default function App() {
  // The app holds state. The components do not: each callback hands back a value.
  const [plan, setPlan] = createSignal("none");
  const [name, setName] = createSignal("");
  const [alerts, setAlerts] = createSignal(false);
  const [events, setEvents] = createSignal<string[]>([]);
  const [error, setError] = createSignal<string>();
  const [extra, setExtra] = createSignal(false);
  const [archived, setArchived] = createSignal(false);
  const [tags, setTags] = createSignal<string[]>(["html"]);
  const [notice, setNotice] = createSignal(false);
  const [hint, setHint] = createSignal(false);
  const [tab, setTab] = createSignal("one");
  const [stars, setStars] = createSignal("4");
  const [more, setMore] = createSignal(false);
  const [late, setLate] = createSignal(false);
  const [leaving, setLeaving] = createSignal(false);
  // Open from the start, when the address asks. The server does not know the
  // address here, and prints the same markup either way.
  const welcome = typeof location !== "undefined" && location.search === "?welcome";

  let byCode: HTMLDialogElement | undefined;

  return (
    <main>
      <Dialog inTrigger={<Button inVariant="danger">Delete project</Button>}>
        <h2>Delete this project?</h2>
        <p>This can't be undone.</p>
        <form method="dialog">
          <Button>Cancel</Button>
        </form>
        {/* Arrives later, in the browser. It has to be wired then too. */}
        <Show when={extra()}>
          <form method="dialog" id="late">
            <Button>Never mind</Button>
          </form>
        </Show>
      </Dialog>

      {/* With `action="/archive"` in place of the callback, this is a server's. */}
      <ConfirmDialog
        inTrigger={<Button>Archive project</Button>}
        inTitle="Archive this project?"
        inDescription="You can bring it back later."
        inConfirmLabel="Archive"
        onInConfirm={() => setArchived(true)}
      />

      <Menu inTrigger={<Button>Options</Button>}>
        <MenuLink href="#settings">Settings</MenuLink>
        <MenuItem inVariant="danger">Delete</MenuItem>
      </Menu>

      <form action="/submitted">
        <Field inLabel="Name" inHint="As it appears on your card." inError={error()}>
          <Input name="name" required onInValueChange={setName} />
        </Field>
        <Field inLabel="Plan">
          <Select
            name="plan"
            onChange={() => setEvents((seen) => [...seen, "native"])}
            onInValueChange={(value) => {
              setEvents((seen) => [...seen, "value"]);
              setPlan(value);
            }}
          >
            <Option value="free">Free</Option>
            <Option value="pro">
              Pro <small>For teams</small>
            </Option>
          </Select>
        </Field>
        {/* The same Select, taking several values: one more prop, and the text
            for the closed control. */}
        <Field inLabel="Tags" inHint="As many as you like.">
          <Select name="tags" inMultiple inLabel="Choose tags" onInValueChange={setTags}>
            <Option value="css">CSS</Option>
            <Option value="html" selected>
              HTML
            </Option>
            <Option value="js">
              JavaScript <small>Optional</small>
            </Option>
          </Select>
        </Field>
        <label>
          <Switch name="alerts" onInCheckedChange={setAlerts} /> Email alerts
        </label>
        <Button type="submit" inVariant="primary">
          Save
        </Button>
      </form>

      <button type="button" id="fail" onClick={() => setError("That name is taken.")}>
        Fail
      </button>
      <button type="button" id="pass" onClick={() => setError(undefined)}>
        Pass
      </button>
      <button type="button" id="more" onClick={() => setExtra(true)}>
        More
      </button>

      {/* Opened from code: the ref is the real <dialog>. */}
      <button type="button" id="by-code" onClick={() => byCode?.showModal()}>
        Open by code
      </button>
      <Dialog ref={(element) => (byCode = element)} aria-label="Opened by code">
        <form method="dialog">
          <Button>Close</Button>
        </form>
      </Dialog>

      {/* Opened and closed by the app's own state. The browser can still close
          it, and the callback keeps the state in step. */}
      <Button onClick={() => setNotice(true)}>Show notice</Button>
      <Dialog inOpen={notice()} onInOpenChange={setNotice} inTitle="Notice">
        <p>Your changes are saved.</p>
        <Button onClick={() => setNotice(false)}>Dismiss</Button>
      </Dialog>

      <Dialog inOpen={welcome} inTitle="Welcome">
        <form method="dialog">
          <Button>Start</Button>
        </form>
      </Dialog>

      {/* In the page only while it is wanted: mounted means open. */}
      <Button onClick={() => setLate(true)}>Mount open</Button>
      <Show when={late()}>
        <Dialog inOpen onInOpenChange={setLate} inTitle="Mounted open">
          <form method="dialog">
            <Button>Done</Button>
          </form>
          <Button onClick={() => setLate(false)}>Remove</Button>
        </Dialog>
      </Show>

      {/* A ConfirmDialog takes the same two props. */}
      <Button onClick={() => setLeaving(true)}>Leave</Button>
      <ConfirmDialog
        inOpen={leaving()}
        onInOpenChange={setLeaving}
        inTitle="Leave without saving?"
        inConfirmLabel="Leave anyway"
      />

      <output id="leaving">{String(leaving())}</output>
      <output id="late">{String(late())}</output>
      {/* A popover takes the same two props as a dialog. */}
      <Button onClick={() => setHint(true)}>Show hint</Button>
      <Popover inOpen={hint()} onInOpenChange={setHint} id="hint-popover">
        <p>Opened by the app's state.</p>
        <Button onClick={() => setHint(false)}>Got it</Button>
      </Popover>

      {/* A group hears the control inside it. */}
      <Tabs onInValueChange={setTab}>
        <Tab name="tab" value="one" checked inLabel="One" />
        <TabPanel>First panel</TabPanel>
        <Tab name="tab" value="two" inLabel="Two" />
        <TabPanel>Second panel</TabPanel>
      </Tabs>

      {/* A range input drawn as stars: its callback gets the value as it is set. */}
      <Rating value="4" aria-label="Stars" onInValueChange={setStars} />

      {/* The field prints the two buttons and points them at the input it holds. */}
      <NumberField inDecrease="One place fewer" inIncrease="One place more">
        <Input type="number" value="2" min="1" aria-label="Places" />
      </NumberField>

      <Details inSummary="More about this" onInOpenChange={setMore}>
        <p>The rest.</p>
      </Details>

      <output id="hint">{String(hint())}</output>
      <output id="tab">{tab()}</output>
      <output id="stars">{stars()}</output>
      <output id="disclosed">{String(more())}</output>
      <output id="notice">{String(notice())}</output>
      <output id="name">{name()}</output>
      <output id="plan">{plan()}</output>
      <output id="alerts">{String(alerts())}</output>
      <output id="events">{events().join(",")}</output>
      <output id="archived">{String(archived())}</output>
      <output id="tags">{tags().join(",")}</output>
    </main>
  );
}
