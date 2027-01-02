// The contract for the layout primitives and the components added with them:
// each generated Vue component prints exactly the markup in html/.
import { expect, test } from "vitest";
import { fixture } from "../unit/html.ts";
import { cases } from "./cases.ts";
import primitives from "./cases/primitives.vue";

test("Grid, Stat, TimelineItem, Steps and ChatBubble print the fixture's markup", async () => {
  const c = await cases(primitives);
  expect(fixture("layout")).toContain(c.grid);
  // A count with no selector of its own is printed as it is written.
  expect(fixture("layout")).toContain(c["grid-count"]);
  for (const name of ["stat", "stat-icon", "timeline-item", "steps", "chat-bubble"]) {
    expect(fixture("content"), name).toContain(c[name]);
  }
});

test("Ambient prints a variable set in style, and Halo wraps what it is given", async () => {
  const c = await cases(primitives);
  for (const name of ["ambient", "ambient-to"]) {
    expect(fixture("ambient"), name).toContain(c[name]);
  }
  expect(fixture("halo")).toContain(c.halo);
});

test("NavbarMenu prints its button before itself and points it at its own id", async () => {
  expect(fixture("navigation")).toContain((await cases(primitives)).navbar);
});

test("SidebarGroup prints its label, and a Carousel takes focus", async () => {
  const c = await cases(primitives);
  expect(fixture("navigation")).toContain(c["sidebar-group"]);
  expect(fixture("carousel")).toContain(c.carousel);
});

test("OtpField and Rating print the native input with its attributes", async () => {
  const c = await cases(primitives);
  for (const name of ["otp", "otp-four", "rating"]) {
    expect(fixture("fields"), name).toContain(c[name]);
  }
});

test("NumberField points both of its buttons at the input it holds", async () => {
  const field = (await cases(primitives))["number-field"] ?? "";
  // The id is the NumberField's to write: both buttons and the input carry the same one.
  const id = /commandfor="([^"]+)"/.exec(field)?.[1] ?? "";
  expect(id).not.toBe("");
  expect(field.split(`commandfor="${id}"`)).toHaveLength(3);
  expect(fixture("fields")).toContain(field.replaceAll(`"${id}"`, '"seats"'));
});
