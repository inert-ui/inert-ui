<!-- Each <test-case> is rendered and compared with the markup in html/. -->
<script lang="ts">
  import { Calendar } from "../../../generated/svelte/index.ts";
</script>

<test-case name="calendar">
  <Calendar id="due" value="2026-11-29" inMonthHref={(month) => `?month=${month}`} />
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
