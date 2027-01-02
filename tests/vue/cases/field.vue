<!-- Each <test-case> is rendered and compared with the markup in html/. -->
<script setup lang="ts">
import { Field, Input, Option, Select, Textarea } from "../../../generated/vue/index.ts";

const noError: string | undefined = undefined;
</script>

<template>
  <test-case name="hint-and-invalid">
    <Field
      id="email-field"
      inLabel="Email"
      inHint="We only use it to sign you in."
      inInvalid="Enter a valid email address."
    >
      <Input
        id="email"
        name="email"
        type="email"
        autocomplete="email"
        required
        placeholder="you@example.com"
      />
    </Field>
  </test-case>

  <!-- An error from the server is linked and marks the control invalid. -->
  <test-case name="server-error">
    <Field id="username-field" inLabel="Username" inError="That name is already taken.">
      <Input
        id="username"
        name="username"
        autocomplete="username"
        spellcheck="false"
        autocapitalize="none"
        value="vlad"
      />
    </Field>
  </test-case>

  <!-- No message, no element. -->
  <test-case name="no-message">
    <Field inLabel="Bio" :inError="noError">
      <Textarea />
    </Field>
  </test-case>

  <test-case name="select">
    <Field inLabel="Plan" inHint="You can change it later.">
      <Select name="plan">
        <Option>Free</Option>
      </Select>
    </Field>
  </test-case>

  <!-- A control that is plain markup is given the attributes, and they add to
       what already describes it. -->
  <test-case name="plain-control">
    <Field inLabel="Code" inHint="Six digits.">
      <input class="in-input" name="code" />
    </Field>
  </test-case>
  <test-case name="described">
    <Field inLabel="Code" inHint="Six digits.">
      <Input name="code" aria-describedby="other" />
    </Field>
  </test-case>

  <!-- An id written on the control is kept, and the label points at it. -->
  <test-case name="own-id">
    <Field inLabel="From">
      <Input name="from" id="mine" />
    </Field>
  </test-case>

  <!-- A label may be markup: a slot of the same name. -->
  <test-case name="label-slot">
    <Field>
      <template #inLabel>Email <small>optional</small></template>
      <Input id="rich" name="email" />
    </Field>
  </test-case>
</template>
