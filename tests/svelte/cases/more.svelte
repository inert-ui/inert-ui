<!-- Each <test-case> is rendered and compared with the markup in html/. -->
<script lang="ts">
  import { DatePicker, HoverCard, Slider } from "../../../generated/svelte/index.ts";
</script>

<test-case name="hover-card">
  <HoverCard id="anna" inTitle="Anna Kowalska" inSubtitle="Joined March 2024">
    {#snippet inTrigger(attrs)}<a href="#anna" id="anna-link" {...attrs}>
        Anna Kowalska
      </a>{/snippet}Writes the weekly digest.
  </HoverCard>
</test-case>
<test-case name="hover-card-plain">
  <HoverCard id="jan">
    {#snippet inTrigger(attrs)}<a href="#jan" id="jan-link" {...attrs}>Jan Novak</a>{/snippet}On the
    Pro plan since 2025.
  </HoverCard>
</test-case>
<test-case name="hover-card-alone">
  <HoverCard>Card</HoverCard>
</test-case>
<test-case name="slider">
  <Slider
    id="price"
    name="price"
    min="0"
    max="500"
    step="50"
    value="250"
    aria-describedby="price-hint"
  />
</test-case>
<test-case name="slider-disabled">
  <Slider id="locked" value="70" disabled />
</test-case>
<test-case name="date-picker">
  <DatePicker
    id="trip"
    name="trip"
    min="2026-11-01"
    max="2026-12-31"
    value="2026-11-29"
    aria-describedby="trip-hint"
  />
</test-case>
<test-case name="date-picker-small">
  <DatePicker inSize="sm" aria-label="Small" />
</test-case>
