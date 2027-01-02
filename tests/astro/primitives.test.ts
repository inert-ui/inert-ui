// The contract for the layout primitives and the components added with them:
// each generated Astro component prints exactly the markup in html/.
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { expect, test } from "vitest";
import { fixture, normalise } from "../unit/html.ts";
import primitives from "./cases/primitives.astro";

/** Renders the page and returns what each of its <test-case> elements holds. */
async function cases(): Promise<Record<string, string>> {
  const container = await AstroContainer.create();
  const html = await container.renderToString(primitives);
  return Object.fromEntries(
    [...html.matchAll(/<test-case name="([^"]+)">([\s\S]*?)<\/test-case>/g)].map(
      ([, name = "", body = ""]) => [name, normalise(body)],
    ),
  );
}

test("Grid, Stat, TimelineItem, Steps and ChatBubble print the fixture's markup", async () => {
  const c = await cases();
  expect(fixture("layout")).toContain(c.grid);
  // A count with no selector of its own is printed as it is written.
  expect(fixture("layout")).toContain(c["grid-count"]);
  for (const name of ["stat", "stat-icon", "timeline-item", "steps", "chat-bubble"]) {
    expect(fixture("content"), name).toContain(c[name]);
  }
});

test("Ambient prints a variable set in style, and Halo wraps what it is given", async () => {
  const c = await cases();
  for (const name of ["ambient", "ambient-to"]) {
    expect(fixture("ambient"), name).toContain(c[name]);
  }
  expect(fixture("halo")).toContain(c.halo);
});

test("NavbarMenu prints its button before itself and points it at its own id", async () => {
  const c = await cases();
  expect(fixture("navigation")).toContain(c.navbar);
});

test("SidebarGroup prints its label, and a Carousel takes focus", async () => {
  const c = await cases();
  expect(fixture("navigation")).toContain(c["sidebar-group"]);
  expect(fixture("carousel")).toContain(c.carousel);
});

test("OtpField, Rating and NumberField print the fixture's markup", async () => {
  const c = await cases();
  for (const name of ["otp", "otp-four", "rating", "number-field"]) {
    expect(fixture("fields"), name).toContain(c[name]);
  }
});
