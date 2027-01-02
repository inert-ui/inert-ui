// The contract for Breadcrumb in Vue: it prints exactly the markup in
// html/breadcrumb.html, from data or from the `<li>`s written inside it.
import { expect, test } from "vitest";
import { fixture, normalise } from "../unit/html.ts";
import { cases } from "./cases.ts";
import page from "./cases/breadcrumb.vue";

test("Breadcrumb prints its trail from inItems, and pages left out in a menu", async () => {
  const c = await cases(page);
  for (const name of ["trail", "linked", "collapsed"]) {
    expect(fixture("breadcrumb"), name).toContain(c[name]);
  }
  const made = c.made ?? "";
  const id = /<div [^>]*id="([^"]+)"/.exec(made)?.[1];
  expect(id).toMatch(/\S/);
  expect(made).toContain(`commandfor="${id ?? "missing"}"`);
  expect(made).toContain('aria-label="Earlier pages"');
});

test("Breadcrumb keeps the attributes it is given, and takes the <li>s written inside it", async () => {
  const c = await cases(page);
  // A page's name may be a function that makes a vnode.
  expect(c.attributes).toBe(
    normalise(
      '<nav aria-label="You are here" class="in-breadcrumb wide"><ol><li><a id="home" href="/">Home</a></li><li><span aria-current="page" id="here"><strong>Here</strong></span></li></ol></nav>',
    ),
  );
  expect(c.children).toBe(
    normalise(
      '<nav aria-label="Breadcrumb" class="in-breadcrumb"><ol><li><a href="/">Home</a></li></ol></nav>',
    ),
  );
});
