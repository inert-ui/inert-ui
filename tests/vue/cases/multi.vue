<!-- Each <test-case> is rendered and compared with the markup in html/. -->
<script setup lang="ts">
import { Field, Option, Select } from "../../../generated/vue/index.ts";
import Languages from "./Languages.vue";
</script>

<template>
  <test-case name="tags">
    <Select inMultiple inLabel="Tags" id="tags" name="tags">
      <Option value="css">CSS</Option>
      <Option value="html" selected>HTML</Option>
      <Option value="js">JavaScript <small>Optional</small></Option>
      <Option value="wasm" disabled>WebAssembly</Option>
    </Select>
  </test-case>
  <test-case name="team">
    <Field inLabel="Team" inHint="Everyone you pick gets an invitation.">
      <Select inMultiple inLabel="Choose people" name="team" id="team">
        <Option value="anna">Anna</Option>
        <Option value="jan">Jan</Option>
      </Select>
    </Field>
  </test-case>
  <test-case name="select-data">
    <Select
      inSize="lg"
      aria-label="Large"
      :inOptions="[
        { value: 'large', content: 'Large' },
        { value: 'other', content: 'Other' },
      ]"
    />
  </test-case>
  <test-case name="select-strings">
    <Select :inOptions="['S', { value: 'M', disabled: true }]" />
  </test-case>
  <test-case name="select-children">
    <Select>
      <Option value="S">S</Option>
      <Option value="M" disabled>M</Option>
    </Select>
  </test-case>
  <test-case name="small">
    <Select inMultiple inLabel="Small" inSize="sm" id="small" name="small">
      <Option value="a" selected>One</Option>
      <Option value="b" selected>Two</Option>
    </Select>
  </test-case>
  <test-case name="off">
    <Select inMultiple inLabel="Regions" id="off" name="region" disabled>
      <Option value="eu" selected>Europe</Option>
    </Select>
  </test-case>

  <!-- An Option made inside the consumer's own component is still found. -->
  <test-case name="one">
    <Select name="tags"><Languages /></Select>
  </test-case>
  <test-case name="several">
    <Select name="tags" inMultiple inLabel="Tags" class="wide" aria-label="Pick tags">
      <Languages />
    </Select>
  </test-case>

  <!-- A plain <option> is printed as a row too. -->
  <test-case name="plain">
    <Select name="tags" inMultiple inLabel="Tags" id="plain">
      <option value="css" selected>CSS</option>
    </Select>
  </test-case>
</template>
