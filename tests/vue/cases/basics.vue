<!-- Each <test-case> is rendered and compared with the markup in html/. -->
<script setup lang="ts">
import { Badge, Button, Input, Option, Select, Textarea } from "../../../generated/vue/index.ts";
</script>

<template>
  <test-case name="button">
    <Button>Default</Button>
  </test-case>
  <test-case name="button-primary">
    <Button inVariant="primary">Primary</Button>
  </test-case>
  <test-case name="button-small">
    <Button inSize="sm">Small</Button>
  </test-case>
  <test-case name="button-danger-disabled">
    <Button inVariant="danger" disabled>Danger</Button>
  </test-case>
  <!-- A prop may be written as HTML writes an attribute, with a dash. -->
  <test-case name="button-dashed">
    <Button in-variant="primary">Primary</Button>
  </test-case>
  <test-case name="button-cancel">
    <Button>Cancel</Button>
  </test-case>
  <test-case name="button-submit">
    <Button type="submit">Save</Button>
  </test-case>
  <test-case name="button-class">
    <Button class="mine">Go</Button>
  </test-case>
  <test-case name="button-classes">
    <Button :class="['mine', { wide: true, off: false }]">Go</Button>
  </test-case>
  <test-case name="badge"> Pro <Badge>Popular</Badge> </test-case>

  <test-case name="input">
    <Input
      id="email"
      name="email"
      type="email"
      autocomplete="email"
      required
      placeholder="you@example.com"
      aria-describedby="email-hint"
    />
  </test-case>
  <test-case name="input-small">
    <Input inSize="sm" value="Small" aria-label="Small" />
  </test-case>
  <test-case name="textarea">
    <Textarea id="bio" name="bio" aria-describedby="bio-hint" />
  </test-case>

  <test-case name="select">
    <Select id="plan" name="plan">
      <Option value="">Choose a plan</Option>
      <Option value="free">Free</Option>
      <Option value="pro">
        Pro <small>For teams</small>
        <Badge>Popular</Badge>
      </Option>
      <optgroup>
        <legend>Enterprise</legend>
        <Option value="ent">Enterprise</Option>
        <Option value="gov" disabled>Government</Option>
      </optgroup>
    </Select>
  </test-case>
  <test-case name="select-large">
    <Select inSize="lg" aria-label="Large">
      <Option value="large">Large</Option>
      <Option value="other">Other</Option>
    </Select>
  </test-case>
</template>
