// The contract for Breadcrumb in React: it prints exactly the markup in
// html/breadcrumb.html, from data or from the `<li>`s written by hand.
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Breadcrumb } from "../../generated/react/index.ts";
import { fixture, normalise } from "./html.ts";

const render = (element: ReactElement): string => normalise(renderToStaticMarkup(element));

test("Breadcrumb prints its trail from inItems, the last item as the current page", () => {
  const html = fixture("breadcrumb");
  expect(html).toContain(
    render(
      <Breadcrumb
        id="trail"
        inItems={[
          { content: "Home", href: "/" },
          { content: "Components", href: "/components" },
          "Breadcrumb",
        ]}
      />,
    ),
  );
  // The current page may be a link too.
  expect(html).toContain(
    render(
      <Breadcrumb
        id="linked"
        inItems={[
          { content: "Home", href: "/" },
          { content: "Settings", href: "/settings" },
        ]}
      />,
    ),
  );
});

test("Breadcrumb puts the pages left out in a menu behind a button", () => {
  expect(fixture("breadcrumb")).toContain(
    render(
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
      />,
    ),
  );

  // Without an id, the menu's id is made up, and the button points at it.
  const made = render(
    <Breadcrumb
      inItems={[{ collapsed: [{ content: "A", href: "/a" }], "aria-label": "Earlier pages" }, "B"]}
    />,
  );
  const id = /<div [^>]*id="([^"]+)"/.exec(made)?.[1];
  expect(id).toMatch(/\S/);
  expect(made).toContain(`commandfor="${id ?? "missing"}"`);
  expect(made).toContain('aria-label="Earlier pages"');
  expect(made).not.toContain("<nav id=");
});

test("Breadcrumb keeps the attributes it is given, and takes the <li>s written by hand", () => {
  expect(
    render(
      <Breadcrumb
        aria-label="You are here"
        className="wide"
        inItems={[
          { content: "Home", href: "/", id: "home" },
          { content: "Here", id: "here" },
        ]}
      />,
    ),
  ).toBe(
    normalise(
      '<nav aria-label="You are here" class="in-breadcrumb wide"><ol><li><a id="home" href="/">Home</a></li><li><span aria-current="page" id="here">Here</span></li></ol></nav>',
    ),
  );
  expect(
    render(
      <Breadcrumb>
        <li>
          <a href="/">Home</a>
        </li>
      </Breadcrumb>,
    ),
  ).toBe(
    normalise(
      '<nav aria-label="Breadcrumb" class="in-breadcrumb"><ol><li><a href="/">Home</a></li></ol></nav>',
    ),
  );
});
