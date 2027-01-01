// The contract for the components added in 0.1.1: each generated Vue
// component prints exactly the markup in html/.
import { expect, test } from "vitest";
import { fixture, normalise } from "../unit/html.ts";
import { cases } from "./cases.ts";
import parity from "./cases/parity.vue";

test("Tabs, Segmented, Toggle and the groups print the fixture's markup", async () => {
  const c = await cases(parity);
  for (const name of [
    "tab",
    "tab-checked",
    "segmented",
    "toggle",
    "toggle-small",
    "button-group",
    "input-group",
  ]) {
    expect(fixture("tabs"), name).toContain(c[name]);
  }
  expect(c["tab-alone"]).toBe(
    normalise('<input class="in-tabs-radio" type="radio" name="t" value="a">'),
  );
  expect(c.tabs).toBe(normalise('<div class="in-tabs mine" id="tabs"></div>'));
});

test("Toast prints its title and its closing form from inTitle, open", async () => {
  const c = await cases(parity);
  expect(fixture("toast")).toContain(c.toast);
  expect(fixture("toast")).toContain(c["toast-auto"]);
  expect(c.toaster).toBe(
    normalise(
      '<div class="in-toaster" role="region" aria-label="Notifications" data-side="top"></div>',
    ),
  );
});

test("Meter, ScrollArea and the info Alert print the fixture's markup", async () => {
  const c = await cases(parity);
  expect(fixture("display")).toContain(c.meter);
  expect(fixture("display")).toContain(c["alert-info"]);
  expect(fixture("scroll-area")).toContain(c["scroll-area"]);
});
