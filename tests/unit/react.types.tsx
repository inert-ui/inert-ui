// Type-level tests. Nothing here runs: `pnpm typecheck` fails if a line that
// should be an error is not one, or if a line that should compile does not.
import type { ReactElement } from "react";
import {
  Accordion,
  Ambient,
  AspectRatio,
  Button,
  Calendar,
  Carousel,
  Details,
  Dialog,
  Field,
  Grid,
  Halo,
  Input,
  MenuItem,
  NumberField,
  Option,
  Rating,
  Select,
  Stack,
  Step,
  Table,
} from "../../generated/react/index.ts";

const people = [{ name: "Anna", messages: 1204 }];

export const good: ReactElement[] = [
  <Button inVariant="primary" inSize="sm" />,
  <Button commandfor="menu" command="toggle-popover" />,
  <a href="/docs" interestfor="hint" />,
  <Select onInValueChange={(value: string) => value.trim()} />,
  <Select onInValueChange={(value) => value.trim()} required autoComplete="country" />,
  <Select inMultiple inLabel="Tags" name="tags" defaultValue={["css"]}>
    <Option value="css">CSS</Option>
  </Select>,
  <Select inMultiple inLabel="Tags" onInValueChange={(values) => values.map((v) => v.trim())} />,
  <Select
    inMultiple
    inLabel={<b>Tags</b>}
    value={["css"]}
    inSize="sm"
    disabled
    aria-label="Tags"
  />,
  <Input type="email" required inSize="lg" />,
  <Dialog closedby="any" inTrigger={<Button>Open</Button>} />,
  <Dialog inOpen={people.length > 0} onInOpenChange={(open: boolean) => !open} />,
  <Field inLabel="Email" inHint={<em>Optional</em>} inError={undefined}>
    <Input type="email" />
  </Field>,
  <select>
    <button>
      <selectedcontent />
    </button>
  </select>,
  <Table
    inHead={["Plan", { content: "Seats", align: "end", sort: "ascending", href: "?sort=seats" }]}
    inBody={[["Free", "1"], { cells: ["Pro", { content: "5", align: "start" }], id: "pro" }]}
  />,
  // The rows' type reaches each column's cell.
  <Table
    inBody={people}
    inHead={[
      { content: "Name", rowHeader: true, cell: (person) => person.name.toUpperCase() },
      { content: "Messages", align: "end", cell: (person) => person.messages.toFixed(0) },
    ]}
  />,
  <Table inHead={["Plan"]}>
    <tr>
      <td>Free</td>
    </tr>
  </Table>,
  // A column of actions, cards on a phone, and a `data-` attribute on a cell given as data.
  <Table
    inMobile="cards"
    data-stretch="off"
    inHead={["Plan", { content: "Actions", hideLabel: true, actions: true, sticky: false }]}
    inBody={[[{ content: "Free", "data-stretch": "off" }, "Edit"]]}
  />,
  <Select
    name="size"
    inOptions={["S", "M", { value: "L", content: <b>Large</b>, disabled: true }]}
  />,
  <Select
    inMultiple
    inLabel="Tags"
    defaultValue={["css"]}
    inOptions={[{ value: "css", key: "c" }]}
  />,
  <Accordion
    inExclusive
    inItems={[{ summary: "Why?", content: <p>Because.</p>, open: true, id: "why", key: "why" }]}
  />,
  <Accordion>
    <Details inSummary="Why?">Because.</Details>
  </Accordion>,
  <MenuItem action="/archive" method="get" name="id" value="42" />,
  <MenuItem action={async () => {}} inVariant="danger" />,
  <Calendar
    name="due"
    defaultValue="2026-11-29"
    inMonthHref={(month) => `?month=${month.trim()}`}
    inWeekStart="monday"
    onInValueChange={(value) => value.trim()}
  />,
];

export const bad: ReactElement[] = [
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
  // @ts-expect-error with several values the closed control needs its text
  <Select inMultiple />,
  // @ts-expect-error the text on the closed control is for several values only
  <Select inLabel="Tags" />,
  // @ts-expect-error with several values the callback gets an array
  <Select inMultiple inLabel="Tags" onInValueChange={(value: string) => value} />,
  // @ts-expect-error several values start from an array
  <Select inMultiple inLabel="Tags" defaultValue="css" />,
  // @ts-expect-error a trigger is an element, not text
  <Dialog inTrigger="Open" />,
  // @ts-expect-error open or closed is true or false
  <Dialog inOpen="true" />,
  // @ts-expect-error the callback gets true or false, not the event
  <Dialog onInOpenChange={(event: Event) => event} />,
  // @ts-expect-error a field wraps one control, not two
  <Field inLabel="Name">
    <Input />
    <Input />
  </Field>,
  // @ts-expect-error a field needs its control
  <Field inLabel="Name" />,
  // @ts-expect-error the rows are given once: in inBody or as children, not both
  <Table inBody={[["Free"]]}>
    <tr />
  </Table>,
  <Table
    inBody={people}
    inHead={[
      // @ts-expect-error a cell knows the rows' type: a name is a string, not a number
      { content: "Name", cell: (person) => person.name satisfies number },
    ]}
  />,
  // @ts-expect-error with items as rows, every column makes its cells
  <Table inBody={people} inHead={[{ content: "Name", cell: (person) => person.name }, "Plan"]} />,
  // @ts-expect-error a cell aligns to the start or the end only
  <Table inHead={[{ content: "Seats", align: "center" }]} />,
  // @ts-expect-error on a phone a table is cards, or what it always is
  <Table inMobile="list" />,
  // @ts-expect-error a column of actions is one or is not
  <Table inHead={[{ content: "Actions", actions: "end" }]} />,
  // @ts-expect-error the options are given once: in inOptions or as children, not both
  <Select inOptions={["S"]}>
    <Option value="M">M</Option>
  </Select>,
  // @ts-expect-error an option given as data needs its value
  <Select inOptions={[{ content: "Small" }]} />,
  // @ts-expect-error the questions are given once: in inItems or as children, not both
  <Accordion inItems={[{ summary: "Why?", content: "Because." }]}>
    <Details inSummary="How?">Like this.</Details>
  </Accordion>,
  // @ts-expect-error a question needs what opens
  <Accordion inItems={[{ summary: "Why?" }]} />,
  // @ts-expect-error exclusive names the questions it prints, so it needs inItems
  <Accordion inExclusive>
    <Details inSummary="Why?">Because.</Details>
  </Accordion>,
  // @ts-expect-error a form is sent by post or get
  <MenuItem action="/archive" method="put" />,
  // A grid's count is any whole number.
  <Grid inCols="7" />,
  <Grid inCols="12" />,
  // @ts-expect-error a count is a whole number
  <Grid inCols="2.5" />,
  // @ts-expect-error a count is a number, not a word
  <Grid inCols="auto" />,
  // @ts-expect-error the count is written as HTML writes it, as text
  <Grid inCols={3} />,
  // @ts-expect-error a gap is none, sm, lg or xl
  <Stack inGap="md" />,
  // @ts-expect-error a stack runs down the page or in a row
  <Stack inDirection="column" />,
  // @ts-expect-error a ratio is one of the listed ones; any other is set with the variable
  <AspectRatio inRatio="5/4" />,
  // @ts-expect-error a carousel shows 2, 3 or 4 slides, or leaves them their width
  <Carousel inShow="5" />,
  // @ts-expect-error a number field is around one control
  <NumberField inIncrease="More" />,
  // @ts-expect-error a callback gives the value, not the event
  <Rating onInValueChange={(event: Event) => event} />,
  <Step inTitle="Plan" aria-current="step" />,
  // A variable of the library is set in `style` with no cast.
  <Grid style={{ "--in-grid-min": "18rem", "--in-gap": 8 }} />,
  // @ts-expect-error any other custom property is still React's to refuse
  <Grid style={{ "--brand": "red" }} />,
  // The picture that lights an Ambient is one of the library's variables.
  <Ambient
    inShape="wash"
    inTo="top-end"
    style={{ "--in-ambient-image": "url(/covers/dune.jpg)" }}
  />,
  // @ts-expect-error the light has four shapes
  <Ambient inShape="ring" />,
  // @ts-expect-error a corner is named by its block side and its inline side
  <Ambient inTo="bottom-right" />,
  // @ts-expect-error the light drifts unless it is told to be still
  <Ambient inMotion="fast" />,
  // @ts-expect-error a halo follows a box, or a circle
  <Halo inShape="square" />,
];
