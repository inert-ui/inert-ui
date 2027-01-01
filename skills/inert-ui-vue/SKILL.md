---
name: inert-ui-vue
description: Use when building or editing UI with inert-ui in a Vue 3 or Nuxt app (imports from "inert-ui/vue"). Covers what differs from the React form of the library, how a trigger is written in a slot, what v-model holds on each component, and what a Dialog can and cannot see.
---

# inert-ui in Vue 3

Read the `inert-ui` skill first: the rules are the same. The components and their `in` props have the same names as in React. This file is only what is Vue's own.

## Setup

```vue
<script setup lang="ts">
import { Button, Dialog, Field, Input } from "inert-ui/vue";
</script>
```

One line. It brings the styles of what you import. Nothing goes in `vite.config` or `nuxt.config`. Vue 3.5 or later.

## The same components, with Vue's names

| Wrong (React habit) | Right (Vue 3) |
| --- | --- |
| `className="mine"` | `class="mine"`, or `:class="['mine', { active }]"` |
| `inTrigger={<Button>Open</Button>}` | a slot named `inTrigger` (below) |
| `inTitle={<b>Edit</b>}` | `inTitle="Edit"` for text, or a slot named `inTitle` for markup |
| `value={name} onInValueChange={setName}` | `v-model="name"` |
| `inOpen={saved} onInOpenChange={setSaved}` | `v-model:inOpen="saved"` |
| `onInValueChange={setPlan}` | `@in-value-change="(value) => (plan = value)"` |
| `onChange`, `onClick` | `@change`, `@click`: Vue's own names for native events |
| `defaultChecked`, `defaultValue` | `checked`, `value`: HTML's own attributes |
| `inItems={[…]}`, `min={0}` | `:inItems="[…]"`, `min="0"` or `:min="0"` |
| `cell: (s) => <Badge>…</Badge>` on a Table column | `cell: "status"`, with `<template #status="s">` in the Table (below) |
| `const open = ref(false)` to show a Dialog a click opens | `inTrigger`, and no ref at all |

A prop may be written `inVariant` or `in-variant`. Use `inVariant`, as the docs do.

## A trigger is a slot

```vue
<Dialog>
  <template #inTrigger>
    <Button inVariant="danger">Delete project</Button>
  </template>
  <h2>Delete this project?</h2>
  <form method="dialog">
    <Button>Cancel</Button>
  </form>
</Dialog>
```

The first element in the slot is pointed at the dialog: a Button of ours or a plain `<button>`. The same goes for `Popover`, `Menu`, `Tooltip`, `HoverCard`, `NavbarMenu` and `ConfirmDialog`. Write no `id` and no `commandfor`.

## v-model

`v-model` is the value and the callback in one. The server prints what it holds, so the page is right before Vue runs.

```vue
<Input v-model="name" name="name" />
<Checkbox v-model="agreed" inLabel="I accept the terms" />
<Select v-model="plan" name="plan">
  <Option value="free">Free</Option>
  <Option value="pro">Pro</Option>
</Select>
<Select v-model="tags" name="tags" inMultiple inLabel="Tags">
  <Option value="css">CSS</Option>
  <Option value="html">HTML</Option>
</Select>
<Tabs v-model="tab">
  <Tab name="settings" value="account" inLabel="Account" />
  <TabPanel>Your name.</TabPanel>
  <Tab name="settings" value="password" inLabel="Password" />
  <TabPanel>Change it here.</TabPanel>
</Tabs>
<Dialog v-model:inOpen="saved" inTitle="Saved">
  <p>Your changes are saved.</p>
</Dialog>
```

| On | `v-model` holds |
| --- | --- |
| `Input`, `Textarea`, `Slider`, `DatePicker`, `OtpField`, `Rating`, `Calendar` | the value, a string |
| `Checkbox`, `Switch`, `Toggle` | `true` or `false` |
| `Radio`, `Tab`, `Segment` | the `value` of the one that is picked |
| `Select` | the chosen value; with `inMultiple`, an array of the ticked values |
| `Tabs`, `Segmented` | the `value` of the radio that is picked |
| `Dialog`, `Drawer`, `ConfirmDialog`, `Popover`, `Menu` | `v-model:inOpen`: whether it is open |
| `Details`, `Toast` | `v-model:open`: whether it is open |

- **A form does not need it.** Without `v-model` the control keeps its own value and the form submits it. Use `v-model` only when the page has to read or write the value in the browser.
- **`v-model:inOpen` needs JavaScript.** Without it the dialog stays closed. For a dialog a click opens, use the `inTrigger` slot.
- **A value is a string,** as HTML has it. A number in the model is compared as text, and what comes back is text.

## A Dialog sees what is written between its tags

A Dialog turns the Button in its `<form method="dialog">` into a submit button and takes its name from its first heading. Both work on what is written between the Dialog's tags, also inside a component of ours such as `DialogFooter` or `Card`.

What a component of your own renders is out of its sight. A Button made there stays `type="button"` and closes nothing, so say it in that component:

```vue
<form method="dialog">
  <Button type="submit">Cancel</Button>
</form>
```

For a heading inside your own component, give the Dialog `inTitle` or `aria-label`.

## Content as a slot

A prop that prints content takes text. For markup, write a slot of the same name: `inTitle`, `inDescription`, `inLabel`, `inHint`, `inError`, `inInvalid`, `inSummary`.

```vue
<Field inHint="We only use it to sign you in." :inError="errors.email">
  <template #inLabel>Email <small>optional</small></template>
  <Input v-model="email" type="email" name="email" />
</Field>
```

## A Table column's cells

A column makes its cells with `cell`: a function that takes the row, or the name of a slot of the Table, which is given the row. Use a function for text and a slot for markup.

```vue
<script setup lang="ts">
import { Badge, Table } from "inert-ui/vue";

interface Subscriber {
  name: string;
  active: boolean;
}
defineProps<{ subscribers: Subscriber[] }>();

const columns = [
  { content: "Name", rowHeader: true, cell: (s: Subscriber) => s.name },
  { content: "Status", cell: "status" },
];
</script>

<template>
  <Table :inBody="subscribers" :inHead="columns">
    <template #status="s">
      <Badge>{{ s.active ? "Active" : "Paused" }}</Badge>
    </template>
  </Table>
</template>
```

The Table reads the row's type from `inBody`, so `s` in the slot is a `Subscriber` with no type written. A `cell` function written in the template is given it too. One written in the script, as above, needs the type on its parameter.

## Things that will catch you

- **Check a template with `vue-tsc`.** A wrong variant, a wrong `v-model` and a slot that does not exist are errors. A misspelt prop name is one only with `"strictTemplates": true` in `vueCompilerOptions`; set `"dataAttributes": ["data-*"]` beside it, for `data-stretch` and `data-span`.
- **One control in a Field.** The first element written in it is the control. It keeps an `id` you wrote, or gets one.
- **A Button inside a Dialog is not its trigger.** Only what is in the `inTrigger` slot is.
- **In a Select, write `Option`.** An `Option` is found anywhere, also inside a component of yours and in a `v-for`. A plain `<option>` works where it is written between the Select's tags.
- **Do not add a `ref`, a watcher or `provide` to open, close or tick something.** The browser keeps that state.
- **Content given as data is text, a vnode, or a function that makes one:** `content: "Yes."` or `content: () => h("p", "Yes.")` in an Accordion's `inItems`, a Select's `inOptions` and a Breadcrumb's `inItems`.
- **`<search>` and `<selectedcontent>` are not elements to Vue 3.5.** Written in a template, each prints nothing and Vue warns. Add `isCustomElement: (tag) => tag === "search" || tag === "selectedcontent"` to the template's `compilerOptions`. A `Select` prints its own `<selectedcontent>` and needs nothing.
- **Vue warns about `<legend>` in `<optgroup>`** when it compiles the template. It is valid there, in a select the browser styles.
- **A template ref gives you the real element,** for anything of your own. A component of ours never needs one.
