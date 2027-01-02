<script setup lang="ts">
// The one line this app is here to test.
import {
  Badge,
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
  Table,
  TabPanel,
  Tabs,
} from "inert-ui/vue";
import { ref } from "vue";

// The app holds state. The components do not: `v-model` and each callback
// hand back a value.
const plan = ref("none");
const name = ref("");
const alerts = ref(false);
const events = ref<string[]>([]);
const archived = ref(false);
const tags = ref<string[]>(["html"]);
const error = ref<string>();
const again = ref(false);
const notice = ref(false);
const late = ref(false);
const leaving = ref(false);
const hint = ref(false);
const tab = ref("one");
const stars = ref("4");
const more = ref(false);
const size = ref("m");
// Open from the start, when the address asks. The server does not know the
// address here, and prints the same markup either way.
const welcome = typeof location !== "undefined" && location.search === "?welcome";

interface Member {
  name: string;
  active: boolean;
}
const members: Member[] = [
  { name: "Anna", active: true },
  { name: "Jan", active: false },
];
// A column makes its cells with a function, or names a slot, which is given the row.
const columns = [
  { content: "Name", rowHeader: true, cell: (member: Member) => member.name },
  { content: "Status", cell: "status" },
];
</script>

<template>
  <main>
    <!-- The trigger is written in a slot. The Dialog points it at itself, is
         named by its heading, and its Cancel closes it. -->
    <Dialog>
      <template #inTrigger><Button inVariant="danger">Delete project</Button></template>
      <h2>Delete this project?</h2>
      <p>This can't be undone.</p>
      <form method="dialog">
        <Button>Cancel</Button>
        <!-- What appears later is wired when it appears. -->
        <Button v-if="again">Never mind</Button>
      </form>
    </Dialog>

    <!-- With `action="/archive"` in place of the listener, this is a server's. -->
    <ConfirmDialog
      inTitle="Archive this project?"
      inDescription="You can bring it back later."
      inConfirmLabel="Archive"
      @in-confirm="archived = true"
    >
      <template #inTrigger><Button>Archive project</Button></template>
    </ConfirmDialog>

    <Menu>
      <template #inTrigger><Button>Options</Button></template>
      <MenuLink href="#settings">Settings</MenuLink>
      <MenuItem inVariant="danger">Delete</MenuItem>
    </Menu>

    <form action="/submitted">
      <Field inLabel="Name" inHint="As it appears on your card." :inError="error">
        <Input v-model="name" name="name" required />
      </Field>
      <Field inLabel="Plan">
        <Select
          name="plan"
          @change="events.push('native')"
          @in-value-change="
            (value: string) => {
              events.push('value');
              plan = value;
            }
          "
        >
          <Option value="free">Free</Option>
          <Option value="pro">Pro <small>For teams</small></Option>
        </Select>
      </Field>
      <!-- The same Select, taking several values: one more prop, and the text
           for the closed control. `v-model` holds the values. -->
      <Field inLabel="Tags" inHint="As many as you like.">
        <Select v-model="tags" name="tags" inMultiple inLabel="Choose tags">
          <Option value="css">CSS</Option>
          <Option value="html">HTML</Option>
          <Option value="js">JavaScript <small>Optional</small></Option>
        </Select>
      </Field>
      <label><Switch v-model="alerts" name="alerts" /> Email alerts</label>
      <Button type="submit" inVariant="primary">Save</Button>
    </form>

    <Button id="fail" @click="error = 'That name is taken.'">Fail</Button>
    <Button id="pass" @click="error = undefined">Pass</Button>
    <Button id="more" @click="again = true">More</Button>

    <!-- Opened and closed by the app's own state. The browser can still close
         it, and `v-model:inOpen` keeps the state in step. -->
    <Button @click="notice = true">Show notice</Button>
    <Dialog v-model:inOpen="notice" inTitle="Notice">
      <p>Your changes are saved.</p>
      <Button @click="notice = false">Dismiss</Button>
    </Dialog>

    <Dialog :inOpen="welcome" inTitle="Welcome">
      <form method="dialog">
        <Button>Start</Button>
      </form>
    </Dialog>

    <!-- In the page only while it is wanted: mounted means open. -->
    <Button @click="late = true">Mount open</Button>
    <Dialog
      v-if="late"
      inOpen
      inTitle="Mounted open"
      @in-open-change="(open: boolean) => (late = open)"
    >
      <form method="dialog">
        <Button>Done</Button>
      </form>
      <Button @click="late = false">Remove</Button>
    </Dialog>

    <!-- A ConfirmDialog takes the same prop. -->
    <Button @click="leaving = true">Leave</Button>
    <ConfirmDialog
      v-model:inOpen="leaving"
      inTitle="Leave without saving?"
      inConfirmLabel="Leave anyway"
    />

    <!-- A popover takes the same prop as a dialog. -->
    <Button @click="hint = true">Show hint</Button>
    <Popover id="hint-popover" v-model:inOpen="hint">
      <p>Opened by the app's state.</p>
      <Button @click="hint = false">Got it</Button>
    </Popover>

    <!-- `v-model` on a group is the value of the radio that is picked. -->
    <Tabs v-model="tab">
      <Tab name="tab" value="one" inLabel="One" />
      <TabPanel>First panel</TabPanel>
      <Tab name="tab" value="two" inLabel="Two" />
      <TabPanel>Second panel</TabPanel>
    </Tabs>
    <Button id="pick-two" @click="tab = 'two'">Pick two</Button>

    <!-- A range input drawn as stars: `v-model` follows the value as it is set. -->
    <Rating v-model="stars" aria-label="Stars" />

    <!-- The field prints the two buttons and points them at the input it holds. -->
    <NumberField inDecrease="One place fewer" inIncrease="One place more">
      <Input type="number" value="2" min="1" aria-label="Places" />
    </NumberField>

    <Details inSummary="More about this" @in-open-change="(open: boolean) => (more = open)">
      <p>The rest.</p>
    </Details>

    <!-- `v-model` the other way: the app writes, and the control shows it. -->
    <Select v-model="size" aria-label="Size" :inOptions="['s', 'm', 'l']" />
    <Button id="large" @click="size = 'l'">Large</Button>

    <Table :inHead="columns" :inBody="members">
      <template #status="member: Member">
        <Badge>{{ member.active ? "Active" : "Paused" }}</Badge>
      </template>
    </Table>

    <output id="hint">{{ hint }}</output>
    <output id="tab">{{ tab }}</output>
    <output id="stars">{{ stars }}</output>
    <output id="disclosed">{{ more }}</output>
    <output id="leaving">{{ leaving }}</output>
    <output id="late">{{ late }}</output>
    <output id="notice">{{ notice }}</output>
    <output id="name">{{ name }}</output>
    <output id="plan">{{ plan }}</output>
    <output id="alerts">{{ alerts }}</output>
    <output id="events">{{ events.join(",") }}</output>
    <output id="archived">{{ archived }}</output>
    <output id="tags">{{ tags.join(",") }}</output>
    <output id="size">{{ size }}</output>
  </main>
</template>
