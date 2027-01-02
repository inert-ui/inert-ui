<!-- Each <test-case> is rendered and compared with the markup in html/. -->
<script setup lang="ts">
import { Calendar } from "../../../generated/vue/index.ts";

const shows = (month: string): string => `?month=${month}`;
</script>

<template>
  <test-case name="calendar">
    <Calendar id="due" value="2026-11-29" :inMonthHref="shows" />
  </test-case>
  <test-case name="calendar-between">
    <Calendar id="trip" inMonth="2026-02" min="2026-02-10" max="2026-02-20" required />
  </test-case>
  <test-case name="calendar-monday">
    <Calendar id="leap" name="day" inMonth="2028-02" inWeekStart="monday" lang="en-GB" />
  </test-case>
  <test-case name="calendar-unnamed">
    <Calendar inMonth="2026-11" />
  </test-case>
  <test-case name="calendar-labelled">
    <Calendar inMonth="2026-11" aria-label="Due date" />
  </test-case>
  <!-- v-model holds the chosen date, and wins over the one chosen to begin with. -->
  <test-case name="calendar-model">
    <Calendar id="due" value="2026-11-02" modelValue="2026-11-29" :inMonthHref="shows" />
  </test-case>
</template>
