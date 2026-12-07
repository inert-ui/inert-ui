// The contract for Breadcrumb in Solid: it prints exactly the markup in
// html/breadcrumb.html, from data or from the `<li>`s written by hand.
import { renderToString } from "@solidjs/web";
import type { JSX } from "@solidjs/web";
import { expect, test } from "vitest";
import { Breadcrumb } from "../../generated/solid/index.ts";
import { fixture, normalise } from "../unit/html.ts";

const render = (view: () => JSX.Element): string => normalise(renderToString(view));

test("Breadcrumb prints its trail from inItems, the last item as the current page", () => {
  const html = fixture("breadcrumb");
  expect(html).toContain(
    render(() => (
      <Breadcrumb
        id="trail"
        inItems={[
          { content: "Home", href: "/" },
          { content: "Components", href: "/components" },
          "Breadcrumb",
        ]}
      />
    )),
  );
  expect(html).toContain(
    render(() => (
      <Breadcrumb
        id="linked"
        inItems={[
          { content: "Home", href: "/" },
          { content: "Settings", href: "/settings" },
        ]}
      />
    )),
  );
});

test("Breadcrumb puts the pages left out in a menu behind a button", () => {
  expect(fixture("breadcrumb")).toContain(
    render(() => (
      <Breadcrumb
        id="docs"
        inItems={[
          { content: "Home", href: "/" },
          {
            collapsed: [
              { content: "Docs", href: "/docs" },
              { content: "Guides", href: "/docs/guides" },
            ],
          },
          { content: "Components", href: "/docs/guides/components" },
          "Breadcrumb",
        ]}
      />
    )),
  );

  const made = render(() => (
    <Breadcrumb
      inItems={[{ collapsed: [{ content: "A", href: "/a" }], "aria-label": "Earlier pages" }, "B"]}
    />
  ));
  const id = /<div [^>]*id="([^"]+)"/.exec(made)?.[1];
  expect(id).toMatch(/\S/);
  expect(made).toContain(`commandfor="${id ?? "missing"}"`);
  expect(made).toContain('aria-label="Earlier pages"');
});

test("Breadcrumb keeps the attributes it is given, and takes the <li>s written by hand", () => {
  expect(
    render(() => (
      <Breadcrumb
        aria-label="You are here"
        class="wide"
        inItems={[
          { content: "Home", href: "/", id: "home" },
          { content: "Here", id: "here" },
        ]}
      />
    )),
  ).toBe(
    normalise(
      '<nav aria-label="You are here" class="in-breadcrumb wide"><ol><li><a id="home" href="/">Home</a></li><li><span aria-current="page" id="here">Here</span></li></ol></nav>',
    ),
  );
  expect(
    render(() => (
      <Breadcrumb>
        <li>
          <a href="/">Home</a>
        </li>
      </Breadcrumb>
    )),
  ).toBe(
    normalise(
      '<nav aria-label="Breadcrumb" class="in-breadcrumb"><ol><li><a href="/">Home</a></li></ol></nav>',
    ),
  );
});
