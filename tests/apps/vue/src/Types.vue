<script setup lang="ts">
// Type-level tests, written as a template. Nothing here runs and nothing
// imports it: `vue-tsc` reads it with the rest of the app. What stands under
// `@vue-expect-error` has to be an error, and nothing else may be one.
// tests/vue/vue.types.tsx holds the same components in JSX. This file is how
// a Vue project writes them, and Vue's checker reads a template its own way:
// a listener and a slot are checked apart from the props beside them.
import { ref } from "vue";
import { Button, Checkbox, Dialog, Grid, Input, Select, Table, Tabs } from "inert-ui/vue";

interface Person {
  name: string;
  messages: number;
}
const people: Person[] = [{ name: "Anna", messages: 1204 }];
const count = ref(1);
const name = ref("Anna");
const tags = ref<string[]>([]);
const open = ref(false);
</script>

<template>
  <!-- What is right. -->
  <Button inVariant="primary" inSize="sm" type="submit" disabled data-stretch>Save</Button>
  <Grid inCols="8" />
  <Input v-model="name" type="email" required inSize="lg" />
  <Checkbox v-model="open" inLabel="Terms" @in-checked-change="(checked) => (open = !checked)" />
  <Tabs v-model="name" @in-value-change="(value) => (name = value.trim())" />
  <!-- A Select's listener is given one value, and with inMultiple a list of them. -->
  <Select v-model="name" name="plan" @in-value-change="(value) => (name = value.trim())" />
  <Select
    v-model="tags"
    inMultiple
    inLabel="Tags"
    @in-value-change="(values) => (tags = values.map((value) => value.trim()))"
  />
  <Dialog v-model:inOpen="open" inTitle="Edit" @in-open-change="(now) => (open = now)">
    <template #inTrigger><Button>Edit</Button></template>
  </Dialog>
  <!-- A column's cell knows the row, as a function and as a slot, with no type written. -->
  <Table
    :inBody="people"
    :inHead="[
      { content: 'Name', cell: (person) => person.name.toUpperCase() },
      { content: 'Messages', cell: 'count' },
    ]"
  >
    <template #count="person">{{ person.messages.toFixed(0) }}</template>
  </Table>

  <!-- What is wrong. -->
  <!-- @vue-expect-error a variant the component does not have -->
  <Button inVariant="loud" />
  <!-- @vue-expect-error a size the component does not have -->
  <Input inSize="huge" />
  <!-- @vue-expect-error a count is a whole number -->
  <Grid inCols="2.5" />
  <!-- @vue-expect-error a prop that is misspelt: this one needs strictTemplates -->
  <Button inVarient="primary" />
  <!-- @vue-expect-error a value HTML does not have for a native attribute -->
  <Button type="sumbit" />
  <!-- @vue-expect-error open or closed is true or false -->
  <Dialog :inOpen="'true'" inTitle="Saved" />
  <!-- @vue-expect-error open or closed is true or false, for v-model too -->
  <Dialog v-model:inOpen="count" inTitle="Saved" />
  <!-- @vue-expect-error a tick is true or false -->
  <Checkbox v-model="name" />
  <!-- @vue-expect-error the tab that is picked is a value, not true or false -->
  <Tabs v-model="open" />
  <!-- @vue-expect-error a Select hands back a string: this one needs strictTemplates -->
  <Select v-model="count" />
  <!-- @vue-expect-error one value is not a list -->
  <Select v-model="tags" />
  <!-- @vue-expect-error several values are a list -->
  <Select v-model="name" inMultiple inLabel="Tags" />
  <!-- @vue-expect-error the callback gets the value, a string -->
  <Select @in-value-change="(value: number) => (count = value)" />
  <!-- @vue-expect-error with several values the callback gets a list -->
  <Select inMultiple inLabel="Tags" @in-value-change="(value: string) => (name = value)" />
  <!-- @vue-expect-error a cell knows the row: a person has no such field -->
  <Table :inBody="people" :inHead="[{ content: 'Name', cell: (person) => person.nmae }]" />
  <Table :inBody="people" :inHead="[{ content: 'Name', cell: 'who' }]">
    <template #who="person">
      <!-- @vue-expect-error a slot knows the row too -->
      <span :title="person.nmae"></span>
    </template>
  </Table>
  <Table :inBody="people" :inHead="[{ content: 'Name', cell: 'who' }]">
    <!-- @vue-expect-error a type written on the slot has to be the row's -->
    <template #who="person: { id: number }">{{ person }}</template>
  </Table>
  <Dialog inTitle="Edit">
    <!-- @vue-expect-error a slot the component does not have -->
    <template #inTriger><Button>Edit</Button></template>
  </Dialog>
</template>
