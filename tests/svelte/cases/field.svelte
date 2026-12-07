<!-- Each <test-case> is rendered and compared with the markup in html/. -->
<script lang="ts">
  import { Field, Input, Option, Select, Textarea } from "../../../generated/svelte/index.ts";

  const noError: string | undefined = undefined;
</script>

<!-- In Svelte the Field writes the control's id. The test puts the fixture's
     id in its place before comparing. -->
<test-case name="hint-and-invalid">
  <Field
    id="email-field"
    inLabel="Email"
    inHint="We only use it to sign you in."
    inInvalid="Enter a valid email address."
  >
    <Input name="email" type="email" autocomplete="email" required placeholder="you@example.com" />
  </Field>
</test-case>

<!-- An error from the server is linked and marks the control invalid. -->
<test-case name="server-error">
  <Field id="username-field" inLabel="Username" inError="That name is already taken.">
    <Input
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
  <Field inLabel="Bio" inError={noError}>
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

<!-- A control that is plain markup is handed the attributes, and they add to
     what already describes it. -->
<test-case name="plain-control">
  <Field inLabel="Code" inHint="Six digits.">
    {#snippet children(control)}
      <input {...control} class="in-input" name="code" />
    {/snippet}
  </Field>
</test-case>
<test-case name="described">
  <Field inLabel="Code" inHint="Six digits.">
    <Input name="code" aria-describedby="other" />
  </Field>
</test-case>

<!-- An id written on the control is replaced: the label has to point at it. -->
<test-case name="own-id">
  <Field inLabel="From">
    <Input name="from" id="mine" />
  </Field>
</test-case>
