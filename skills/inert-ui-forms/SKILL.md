---
name: inert-ui-forms
description: Use when building a form with inert-ui: fields, validation in the browser and on the server, checkboxes, radios, selects, and forms inside dialogs. Forms work with no script and submit to a server action or a URL.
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
<Choice><Checkbox name="terms" required /> I accept the terms</Choice>

<Fieldset>
  <legend>Plan</legend>
  <Choice><Radio name="plan" value="free" defaultChecked /> Free</Choice>
  <Choice><Radio name="plan" value="pro" /> Pro</Choice>
</Fieldset>

<Choice><Switch name="alerts" /> Email alerts</Choice>
```

A `Choice` is the label around the control and its text. Radios always sit in a `Fieldset` with a `<legend>`.

## One of many, and several of many

```tsx
<Field inLabel="Plan">
  <Select name="plan">
    <Option value="free">Free</Option>
    <Option value="pro">Pro <small>For teams</small></Option>
  </Select>
</Field>

<Field inLabel="Tags" inHint="As many as you like.">
  <Select name="tags" inMultiple inLabel="Choose tags">
    <Option value="css">CSS</Option>
    <Option value="html">HTML</Option>
  </Select>
</Field>
```

The second sends one `tags` for each ticked option: read them on the server with `formData.getAll("tags")`. `inLabel` is the text on the closed control, which also shows how many are ticked. Ticked to begin with: `defaultValue={["css"]}` on the Select in React, `selected` on the Option in Solid and Astro.

## A form in a dialog

```tsx
<Dialog inTrigger={<Button>Add subscriber</Button>}>
  <DialogHeader><h2>Add subscriber</h2></DialogHeader>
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

Forms cannot be nested. Keep the Cancel form and the real form apart, and point the submit button at the real one with `form="…"`.

## Do not

- Do not add `noValidate`. The browser's check is what blocks a bad submit without script.
- Do not track input values in state to validate them. Read them on the server.
- Do not give a field two controls, or wrap the control in another element inside `Field`.
- Do not hide the server error behind a toast. `inError` puts it where the field is.

## Limits to tell the user about

- On a blocked submit the browser also shows its own message bubble next to the field. Without script it cannot be turned off.
- `inInvalid` is one message per field, whatever the rule that failed.
- A Select with `inMultiple` has no `required`: HTML cannot ask for "at least one" checkbox. Check on the server and answer with `inError`.
- A Select with `inMultiple` shows a count when closed. Without script it cannot show the chosen names.
