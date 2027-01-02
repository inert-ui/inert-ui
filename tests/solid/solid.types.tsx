// Type-level tests. Nothing here runs: `pnpm typecheck` fails if a line that
// should be an error is not one, or if a line that should compile does not.
import type { JSX } from "@solidjs/web";
import {
  Accordion,
  Button,
  Details,
  Dialog,
  Field,
  Grid,
  Input,
  MenuItem,
  Option,
  Select,
  Stack,
  Table,
} from "../../generated/solid/index.ts";

const people = [{ name: "Anna", messages: 1204 }];

export const good: (() => JSX.Element)[] = [
  () => <Button inVariant="primary" inSize="sm" />,
  () => <Button commandfor="menu" command="toggle-popover" />,
  () => <a href="/docs" interestfor="hint" />,
  () => <Select onInValueChange={(value: string) => value.trim()} />,
  () => <Input type="email" required inSize="lg" />,
  () => <Dialog closedby="any" inTrigger={<Button>Open</Button>} />,
  () => <Dialog inOpen={people.length > 0} onInOpenChange={(open: boolean) => !open} />,
  () => (
    <Field inLabel="Email" inHint={<em>Optional</em>} inError={undefined}>
      <Input type="email" />
    </Field>
  ),
  () => (
    <select>
      <button>
        <selectedcontent />
      </button>
    </select>
  ),
  // The rows' type reaches each column's cell.
  () => (
    <Table
      inBody={people}
      inHead={[
        { content: "Name", rowHeader: true, cell: (person) => person.name.toUpperCase() },
        { content: "Messages", align: "end", cell: (person) => person.messages.toFixed(0) },
      ]}
    />
  ),
  // A column of actions, cards on a phone, and a `data-` attribute on a cell given as data.
  () => (
    <Table
      inMobile="cards"
      data-stretch="off"
      inHead={["Plan", { content: "Actions", hideLabel: true, actions: true, sticky: false }]}
      inBody={[[{ content: "Free", "data-stretch": "off" }, "Edit"]]}
    />
  ),
  () => <Select inOptions={["S", { value: "L", content: <b>Large</b>, disabled: true }]} />,
  () => <Select inMultiple inLabel="Tags" inOptions={[{ value: "css", selected: true }]} />,
  () => (
    <Accordion inExclusive inItems={[{ summary: "Why?", content: <p>Because.</p>, open: true }]} />
  ),
  () => <MenuItem action="/archive" method="get" name="id" value="42" />,
];

export const bad: (() => JSX.Element)[] = [
  // @ts-expect-error a variant the component does not have
  () => <Button inVariant="loud" />,
  // @ts-expect-error a size the component does not have
  () => <Input inSize="huge" />,
  // @ts-expect-error a callback gets the value, a string, not the event
  () => <Select onInValueChange={(value: number) => value} />,
  // @ts-expect-error a field needs its control
  () => <Field inLabel="Name" />,
  // @ts-expect-error open or closed is true or false
  () => <Dialog inOpen="true" />,
  // @ts-expect-error the callback gets true or false, not the event
  () => <Dialog onInOpenChange={(event: Event) => event} />,
  () => (
    <Table
      inBody={people}
      inHead={[
        // @ts-expect-error a cell knows the rows' type: a name is a string, not a number
        { content: "Name", cell: (person) => person.name satisfies number },
      ]}
    />
  ),
  // @ts-expect-error on a phone a table is cards, or what it always is
  () => <Table inMobile="list" />,
  () => (
    // @ts-expect-error the options are given once: in inOptions or as children, not both
    <Select inOptions={["S"]}>
      <Option value="M">M</Option>
    </Select>
  ),
  // @ts-expect-error an option given as data needs its value
  () => <Select inOptions={[{ content: "Small" }]} />,
  // @ts-expect-error a question needs what opens
  () => <Accordion inItems={[{ summary: "Why?" }]} />,
  () => (
    // @ts-expect-error exclusive names the questions it prints, so it needs inItems
    <Accordion inExclusive>
      <Details inSummary="Why?">Because.</Details>
    </Accordion>
  ),
  // @ts-expect-error a form is sent by post or get
  () => <MenuItem action="/archive" method="put" />,
  // A grid's count is any whole number.
  () => <Grid inCols="7" />,
  // @ts-expect-error a count is a whole number
  () => <Grid inCols="2.5" />,
  // @ts-expect-error a count is a number, not a word
  () => <Grid inCols="auto" />,
  // @ts-expect-error a gap is none, sm, lg or xl
  () => <Stack inGap="md" />,
  // A variable of the library is set in `style` with no cast.
  () => <Grid style={{ "--in-grid-min": "18rem" }} />,
];
