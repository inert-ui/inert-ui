---
name: inert-ui-forms
description: Use when building a form with inert-ui: fields, validation in the browser and on the server, checkboxes, radios, selects, number, date, code, rating and file inputs, and forms inside dialogs. Forms work with no script and submit to a server action or a URL.
---

# Forms with inert-ui

A form here is an HTML form. The browser validates it, the server answers it, and both kinds of error look the same. No form library and no state are needed.

## A field

```tsx
<Field
  inLabel="Email"
  inHint="We only use it to sign you in."
  inInvalid="Enter a valid email address."
  inError={errors?.email}
>
  <Input type="email" name="email" required />
</Field>
```

- `inLabel` and `inHint` are tied to the control for you. Write no ids.
- `inInvalid` is the message for the browser's own validation. It appears after the user leaves the control with a value the browser rejects, and on a blocked submit. No script.
- `inError` is an error to show now, usually one the server returned. It marks the control invalid for assistive technology. Pass `undefined` when there is none.
- Validation rules are HTML attributes on the control: `required`, `type="email"`, `minLength`, `pattern`, `min`, `max`.

## With a server action (React)

```tsx
// A Server Component. The form posts to the action; errors come back as props.
export default function Signup({ errors }: { errors?: { email?: string } }) {
  return (
    <form action={createAccount}>
      <Field inLabel="Email" inInvalid="Enter a valid email address." inError={errors?.email}>
        <Input type="email" name="email" required />
      </Field>
      <Button type="submit" inVariant="primary">Create account</Button>
    </form>
  );
}
```

`Button` prints `type="button"`, so the submit button must say `type="submit"`.

## Choices

```tsx
<Checkbox name="terms" required inLabel="I accept the terms" />

<Fieldset>
  <legend>Plan</legend>
  <Radio name="plan" value="free" defaultChecked inLabel="Free" />
  <Radio name="plan" value="pro" inLabel="Pro" />
</Fieldset>

<Switch name="alerts" inLabel="Email alerts" />
```

`inLabel` prints the label around the control, so a press on the words ticks it and there is no id. Radios always sit in a `Fieldset` with a `<legend>`. For a label that holds markup, write a `Choice` around the control and its words.

## One of many, and several of many

```tsx
<Field inLabel="Plan">
  <Select name="plan">
    <Option value="free">Free</Option>
    <Option value="pro">Pro <small>For teams</small></Option>
  </Select>
</Field>

<Field inLabel="Size">
  <Select name="size" inOptions={["S", "M", { value: "L", content: "Large" }]} />
</Field>

<Field inLabel="Tags" inHint="As many as you like.">
  <Select name="tags" inMultiple inLabel="Choose tags">
    <Option value="css">CSS</Option>
    <Option value="html">HTML</Option>
  </Select>
</Field>
```

`inOptions` is the options as data: a string is both the value and the text. The last Select sends one `tags` for each ticked option: read them on the server with `formData.getAll("tags")`. Its `inLabel` is the text on the closed control, which also shows how many are ticked.

Chosen to begin with: `defaultValue="pro"`, or `defaultValue={["css"]}` for several, on the Select in React. In Solid, Astro, Svelte and Vue write `selected` on the Option.

## The other controls

Each is a native input, so a form sends it and `required`, `min`, `max` and `step` work as HTML has them.

| For | Use | It is |
|---|---|---|
| A few lines of text | `Textarea` | a `<textarea>` |
| One of two to five, side by side | `Segmented` of `Segment`s with one `name` | radios |
| On or off, drawn as a button | `Toggle`, several in a `ButtonGroup` | a checkbox |
| A number from a range | `Slider` | a range input |
| A number with buttons to step it | `NumberField` around an `<Input type="number">` | a number input; the buttons need `inert-ui/commands` |
| A date | `DatePicker`, or `Calendar` for a month in the page | a date input; radios |
| A code of a few digits | `OtpField` | one text input, `maxlength` cells |
| A score in stars | `Rating` | a range input |
| A file | `FileInput`, `inVariant="dropzone"` for a large area | a file input |
| A unit or a button joined to an input | `InputGroup` with `InputGroupText` or a `Button` | a `<div>` around them |

```tsx
<Field inLabel="Seats">
  <NumberField inDecrease="One seat fewer" inIncrease="One seat more">
    <Input type="number" name="seats" defaultValue={2} min={1} max={10} />
  </NumberField>
</Field>

<Segmented aria-label="Billing">
  <Segment name="billing" value="month" defaultChecked inLabel="Monthly" />
  <Segment name="billing" value="year" inLabel="Yearly" />
</Segmented>
```

A `Button`, an `Input` and a `Select` of one `inSize` are the same height, so a row of them lines up.

## A form in a dialog

```tsx
<Dialog inTrigger={<Button>Add subscriber</Button>} inTitle="Add subscriber" closedby="closerequest">
  <DialogBody>
    <form id="new-subscriber" action={addSubscriber}>
      <Field inLabel="Name" inInvalid="Enter a name.">
        <Input name="name" required />
      </Field>
    </form>
  </DialogBody>
  <DialogFooter>
    <form method="dialog"><Button>Cancel</Button></form>
    <Button type="submit" inVariant="primary" form="new-subscriber">Add</Button>
  </DialogFooter>
</Dialog>
```

- **Forms cannot be nested.** Keep the Cancel form and the real form apart, and point the submit button at the real one with `form="…"`.
- **`closedby="closerequest"` keeps it open on a click outside.** A Dialog closes on one by default, and what was typed would be lost.
- **To show the server's errors in the dialog again,** print it with `inOpen` when there are errors. That needs JavaScript: see "Opening a dialog from code" in the `inert-ui` skill. Where the form must work without script, give it a page of its own.

## Do not

- Do not add `noValidate`. The browser's check is what blocks a bad submit without script.
- Do not track input values in state to validate them. Read them on the server.
- Do not give a field two controls, or wrap the control in another element inside `Field`.
- Do not hide the server error behind a toast. `inError` puts it where the field is.
- Do not build a stepper, a star rating or a code field from buttons and state. `NumberField`, `Rating` and `OtpField` are inputs a form sends.

## Limits to tell the user about

- On a blocked submit the browser also shows its own message bubble next to the field. Without script it cannot be turned off.
- `inInvalid` is one message per field, whatever the rule that failed.
- A Select with `inMultiple` has no `required`: HTML cannot ask for "at least one" checkbox. Check on the server and answer with `inError`.
- A Select with `inMultiple` shows a count when closed. Without script it cannot show the chosen names.
- The buttons of a `NumberField` are not shown where scripting is off. The input keeps the arrows the browser draws.
- A `DatePicker` opens the browser's own calendar, which cannot be styled.

## In other frameworks, and in plain HTML

The examples are React. Solid is written the same way. In Astro, Svelte and Vue read that framework's skill as well: text props take text, and Vue has `v-model`. In plain HTML a Field is a `<div class="in-field">` with the label's `for` and the ids written by hand, and a server's error is `<p class="in-error" data-source="server">`: see the `inert-ui-html` skill.
