<!-- Each <test-case> is rendered and compared with the markup in html/. -->
<script setup lang="ts">
import { DatePicker, HoverCard, Slider } from "../../../generated/vue/index.ts";
</script>

<template>
  <test-case name="hover-card">
    <HoverCard id="anna" inTitle="Anna Kowalska" inSubtitle="Joined March 2024">
      <template #inTrigger><a href="#anna" id="anna-link">Anna Kowalska</a></template>
      Writes the weekly digest.
    </HoverCard>
  </test-case>
  <test-case name="hover-card-plain">
    <HoverCard id="jan">
      <template #inTrigger><a href="#jan" id="jan-link">Jan Novak</a></template>
      On the Pro plan since 2025.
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
</template>
