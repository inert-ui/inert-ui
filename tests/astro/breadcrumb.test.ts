// The contract for Breadcrumb in Astro: it prints exactly the markup in
// html/breadcrumb.html, from data or from the `<li>`s written in the slot.
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { expect, test } from "vitest";
import { fixture, normalise } from "../unit/html.ts";
import page from "./cases/breadcrumb.astro";

async function cases(): Promise<Record<string, string>> {
  const container = await AstroContainer.create();
  const html = await container.renderToString(page);
  return Object.fromEntries(
    [...html.matchAll(/<test-case name="([^"]+)">([\s\S]*?)<\/test-case>/g)].map(
      ([, name = "", body = ""]) => [name, normalise(body)],
    ),
  );
}

test("Breadcrumb prints its trail from inItems, and pages left out in a menu", async () => {
  const c = await cases();
  for (const name of ["trail", "linked", "collapsed"]) {
    expect(fixture("breadcrumb"), name).toContain(c[name]);
  }
  const made = c.made ?? "";
  const id = /<div [^>]*id="([^"]+)"/.exec(made)?.[1];
  expect(id).toMatch(/\S/);
  expect(made).toContain(`commandfor="${id ?? "missing"}"`);
  expect(made).toContain('aria-label="Earlier pages"');
});

test("Breadcrumb keeps the attributes it is given, and takes the <li>s in its slot", async () => {
  const c = await cases();
  // Text is text: what looks like a tag is escaped.
  expect(c.attributes).toBe(
    normalise(
      '<nav aria-label="You are here" class="in-breadcrumb wide"><ol><li><a id="home" href="/">Home</a></li><li><span aria-current="page" id="here">1 &lt; 2</span></li></ol></nav>',
    ),
  );
  expect(c.children).toBe(
    normalise(
      '<nav aria-label="Breadcrumb" class="in-breadcrumb"><ol><li><a href="/">Home</a></li></ol></nav>',
    ),
  );
});
