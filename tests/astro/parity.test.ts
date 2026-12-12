// The contract for the components added in 0.1.1: each generated Astro
// component prints exactly the markup in html/.
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { expect, test } from "vitest";
import { fixture, normalise } from "../unit/html.ts";
import parity from "./cases/parity.astro";

/** Renders the page and returns what each of its <test-case> elements holds. */
async function cases(): Promise<Record<string, string>> {
  const container = await AstroContainer.create();
  const html = await container.renderToString(parity);
  return Object.fromEntries(
    [...html.matchAll(/<test-case name="([^"]+)">([\s\S]*?)<\/test-case>/g)].map(
      ([, name = "", body = ""]) => [name, normalise(body)],
    ),
  );
}

test("Tabs, Segmented, Toggle and the groups print the fixture's markup", async () => {
  const c = await cases();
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
  const c = await cases();
  expect(fixture("toast")).toContain(c.toast);
  expect(fixture("toast")).toContain(c["toast-auto"]);
  expect(c.toaster).toBe(
    normalise(
      '<div class="in-toaster" role="region" aria-label="Notifications" data-side="top"></div>',
    ),
  );
});

test("Meter, ScrollArea and the info Alert print the fixture's markup", async () => {
  const c = await cases();
  expect(fixture("display")).toContain(c.meter);
  expect(fixture("display")).toContain(c["alert-info"]);
  expect(fixture("scroll-area")).toContain(c["scroll-area"]);
});
