/** @jsxImportSource vue */
// Type-level tests. Nothing here runs: `pnpm typecheck` fails if a line that
// should be an error is not one, or if a line that should compile does not.
// JSX is how a component's props are checked here, as a template's are by
// Vue's own checker; the Vue app under tests/apps is checked by that one.
import { h, type VNode } from "vue";
import {
  Accordion,
  Ambient,
  AspectRatio,
  Button,
  Calendar,
  Carousel,
  Checkbox,
  Dialog,
  Field,
  Grid,
  Halo,
  Input,
  MenuItem,
  Rating,
  Select,
  Stack,
  Step,
  Table,
  Tabs,
} from "../../generated/vue/index.ts";

const people = [{ name: "Anna", messages: 1204 }];

export const good: VNode[] = [
  <Button inVariant="primary" inSize="sm" />,
  <Button commandfor="menu" command="toggle-popover" type="submit" disabled />,
  <a href="/docs" interestfor="hint" />,
  <div popover="" />,
  <Select onInValueChange={(value: string) => value.trim()} />,
  <Select onInValueChange={(value) => value.trim()} required autocomplete="country" />,
  // `v-model` is these two props: the value, and the listener that writes it back.
  <Select modelValue="pro" onUpdate:modelValue={(value) => value.trim()} />,
  <Select inMultiple inLabel="Tags" name="tags" modelValue={["css"]} />,
  <Select inMultiple inLabel="Tags" onInValueChange={(values) => values.map((v) => v.trim())} />,
  <Select name="size" inOptions={["S", "M", { value: "L", content: "Large", disabled: true }]} />,
  <Input type="email" required inSize="lg" modelValue="a" />,
  <Input onInValueChange={(value) => value.trim()} onUpdate:modelValue={(value) => value.trim()} />,
  <Checkbox modelValue={true} onInCheckedChange={(checked) => !checked} inLabel="Terms" />,
  <Tabs modelValue="account" onInValueChange={(value) => value.trim()} />,
  <Dialog closedby="any" inTitle="Edit" inOpen={people.length > 0} />,
  <Dialog onInOpenChange={(open: boolean) => !open} onUpdate:inOpen={(open) => !open} />,
  <Field inLabel="Email" inHint="Optional" inError={undefined} />,
  <Table
    inHead={["Plan", { content: "Seats", align: "end", sort: "ascending", href: "?sort=seats" }]}
    inBody={[["Free", "1"], { cells: ["Pro", { content: "5", align: "start" }], id: "pro" }]}
  />,
  // The rows' type reaches each column's cell. A column may name a slot instead.
  <Table
    inBody={people}
    inHead={[
      { content: "Name", rowHeader: true, cell: (person) => person.name.toUpperCase() },
      { content: "Messages", align: "end", cell: (person) => person.messages.toFixed(0) },
      { content: "Status", cell: "status" },
    ]}
  />,
  // A column of actions, cards on a phone, and a `data-` attribute on a cell given as data.
  <Table
    inMobile="cards"
    data-stretch="off"
    inHead={["Plan", { content: "Actions", hideLabel: true, actions: true, sticky: false }]}
    inBody={[[{ content: "Free", "data-stretch": "off" }, "Edit"]]}
  />,
  <Accordion
    inExclusive
    inItems={[{ summary: "Why?", content: () => h("p", "Because."), open: true, id: "why" }]}
  />,
  <MenuItem action="/archive" method="get" name="id" value="42" inVariant="danger" />,
  <Calendar
    name="due"
    value="2026-11-29"
    modelValue="2026-11-30"
    inMonthHref={(month) => `?month=${month.trim()}`}
    inWeekStart="monday"
    onInValueChange={(value) => value.trim()}
  />,
  <Step inTitle="Plan" aria-current="step" />,
  // A variable of the library is set in `style` with no cast.
  <Grid style={{ "--in-grid-min": "18rem", "--in-gap": 8 }} />,
  <Ambient inShape="wash" inTo="top-end" />,
];

export const bad: VNode[] = [
  // @ts-expect-error a week starts on Sunday or Monday
  <Calendar inWeekStart="saturday" />,
  // @ts-expect-error the arrows' address is made from the month, so it is a function
  <Calendar inMonthHref="?month=2026-12" />,
  // @ts-expect-error a variant the component does not have
  <Button inVariant="loud" />,
  // @ts-expect-error a size the component does not have
  <Input inSize="huge" />,
  // @ts-expect-error a callback gets the value, a string, not the event
  <Select onInValueChange={(value: number) => value} />,
  // @ts-expect-error with several values the callback gets an array
  <Select inMultiple inLabel="Tags" onInValueChange={(value: string) => value} />,
  // @ts-expect-error several values are held as an array
  <Select inMultiple inLabel="Tags" modelValue="css" />,
  // @ts-expect-error one value is not a list
  <Select modelValue={["css"]} />,
  // @ts-expect-error a tick is true or false
  <Checkbox modelValue="yes" />,
  // @ts-expect-error open or closed is true or false
  <Dialog inOpen="true" />,
  // @ts-expect-error the callback gets true or false, not the event
  <Dialog onInOpenChange={(event: Event) => event} />,
  <Table
    inBody={people}
    inHead={[
      // @ts-expect-error a cell knows the rows' type: a name is a string, not a number
      { content: "Name", cell: (person) => person.name satisfies number },
    ]}
  />,
  // @ts-expect-error a cell aligns to the start or the end only
  <Table inHead={[{ content: "Seats", align: "center" }]} />,
  // @ts-expect-error on a phone a table is cards, or what it always is
  <Table inMobile="list" />,
  // @ts-expect-error a column of actions is one or is not
  <Table inHead={[{ content: "Actions", actions: "end" }]} />,
  // @ts-expect-error an option given as data needs its value
  <Select inOptions={[{ content: "Small" }]} />,
  // @ts-expect-error a question needs what opens
  <Accordion inItems={[{ summary: "Why?" }]} />,
  // @ts-expect-error a form is sent by post or get
  <MenuItem action="/archive" method="put" />,
  // A grid's count is any whole number.
  <Grid inCols="7" />,
  // @ts-expect-error a count is a whole number
  <Grid inCols="2.5" />,
  // @ts-expect-error a count is a number, not a word
  <Grid inCols="auto" />,
  // @ts-expect-error a gap is none, sm, lg or xl
  <Stack inGap="md" />,
  // @ts-expect-error a ratio is one of the listed ones; any other is set with the variable
  <AspectRatio inRatio="5/4" />,
  // @ts-expect-error a carousel shows 2, 3 or 4 slides, or leaves them their width
  <Carousel inShow="5" />,
  // @ts-expect-error a callback gives the value, not the event
  <Rating onInValueChange={(event: Event) => event} />,
  // @ts-expect-error the light has four shapes
  <Ambient inShape="ring" />,
  // @ts-expect-error a halo follows a box, or a circle
  <Halo inShape="square" />,
];
