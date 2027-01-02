// The contract for the layout primitives and the components added with them:
// each generated Svelte component prints exactly the markup in html/.
import { render } from "svelte/server";
import { expect, test } from "vitest";
import { fixture, normalise } from "../unit/html.ts";
import primitives from "./cases/primitives.svelte";

/** Renders the page and returns what each of its <test-case> elements holds. */
function cases(): Record<string, string> {
  // Svelte marks where its blocks begin and end with comments, for hydration.
  const html = render(primitives).body.replaceAll(/<!--[\s\S]*?-->|<!>/g, "");
  return Object.fromEntries(
    [...html.matchAll(/<test-case name="([^"]+)">([\s\S]*?)<\/test-case>/g)].map(
      ([, name = "", body = ""]) => [name, normalise(body)],
    ),
  );
}

test("Grid, Stat, TimelineItem, Steps and ChatBubble print the fixture's markup", () => {
  const c = cases();
  expect(fixture("layout")).toContain(c.grid);
  // A count with no selector of its own is printed as it is written.
  expect(fixture("layout")).toContain(c["grid-count"]);
  for (const name of ["stat", "stat-icon", "timeline-item", "steps", "chat-bubble"]) {
    expect(fixture("content"), name).toContain(c[name]);
  }
});

test("Ambient prints a variable set in style, and Halo wraps what it is given", () => {
  const c = cases();
  for (const name of ["ambient", "ambient-to"]) {
    expect(fixture("ambient"), name).toContain(c[name]);
  }
  expect(fixture("halo")).toContain(c.halo);
});

test("NavbarMenu prints its button before itself and points it at its own id", () => {
  expect(fixture("navigation")).toContain(cases().navbar);
});

test("SidebarGroup prints its label, and a Carousel takes focus", () => {
  const c = cases();
  expect(fixture("navigation")).toContain(c["sidebar-group"]);
  expect(fixture("carousel")).toContain(c.carousel);
});

test("OtpField and Rating print the native input with its attributes", () => {
  const c = cases();
  for (const name of ["otp", "otp-four", "rating"]) {
    expect(fixture("fields"), name).toContain(c[name]);
  }
});

test("NumberField points both of its buttons at the input it holds", () => {
  const field = cases()["number-field"] ?? "";
  // The id is the NumberField's to write: both buttons and the input carry the same one.
  const id = /commandfor="([^"]+)"/.exec(field)?.[1] ?? "";
  expect(id).not.toBe("");
  expect(field.split(`commandfor="${id}"`)).toHaveLength(3);
  expect(fixture("fields")).toContain(field.replaceAll(`"${id}"`, '"seats"'));
});
