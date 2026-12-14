// Temporary: numbers from each engine, to see what differs. Removed before this is merged.
import { test, type Locator, type Page } from "@playwright/test";
import { pixels, withCss, type Rgb } from "./support.ts";

const red = ".in-ambient { --in-ambient-strength: 1; --in-ambient-color: #e11d48; }";

async function corners(page: Page, id: string) {
  const el = page.locator(id);
  await el.scrollIntoViewIfNeeded();
  const box = await el.boundingBox();
  if (!box) return null;
  const at = await pixels(page);
  const p = (x: number, y: number): Rgb => at(box.x + x, box.y + y);
  return {
    size: [Math.round(box.width), Math.round(box.height)],
    tl: p(6, 6),
    tr: p(box.width - 6, 6),
    bl: p(6, box.height - 6),
    br: p(box.width - 6, box.height - 6),
    mid: p(box.width / 2, 8),
  };
}

const pseudo = (el: Locator, which: string, props: string[]) =>
  el.evaluate(
    (node, given) => {
      const cs = getComputedStyle(node, given.which);
      return Object.fromEntries(
        given.props.map((name) => [name, cs.getPropertyValue(name).slice(0, 90)]),
      );
    },
    { which, props },
  );

test("probe: ambient", async ({ page, browserName }) => {
  const out: Record<string, unknown> = { engine: browserName };
  const variants: Record<string, string> = {
    asIs: "",
    noMask: ".in-ambient::before { mask-image: none; }",
    noMaskNoBlur: ".in-ambient::before { mask-image: none; filter: none; }",
    maskOnly: ".in-ambient::before { filter: none; }",
    noOverscan: ".in-ambient::before { inset: 0; padding: 0; }",
    hostNoClip: ".in-ambient { overflow: visible; }",
  };
  for (const [name, css] of Object.entries(variants)) {
    await page.goto(withCss("ambient", red + css));
    out[name] = {
      small: await corners(page, "#to-bottom-end"),
      wide: await corners(page, "#ambient-spot"),
      wash: await corners(page, "#ambient-wash"),
      cone: await corners(page, "#ambient-cone"),
    };
  }
  await page.goto(withCss("ambient", red));
  out.styles = await pseudo(page.locator("#ambient-spot"), "::before", [
    "filter",
    "opacity",
    "mask-image",
    "mask-origin",
    "mask-clip",
    "mask-composite",
    "top",
    "left",
    "padding-top",
    "width",
    "height",
    "background-image",
    "background-size",
    "background-origin",
    "transform-origin",
    "animation-name",
  ]);
  out.supports = await page.evaluate(() => ({
    relative: CSS.supports("color: oklch(from red l c h)"),
    star: CSS.supports("mask-composite: intersect"),
    clip: CSS.supports("overflow: clip"),
  }));
  console.log("PROBE-AMBIENT " + JSON.stringify(out));
});

test("probe: halo", async ({ page, browserName }) => {
  const out: Record<string, unknown> = { engine: browserName };
  const variants: Record<string, string> = {
    asIs: "",
    noRoot: ".in-halo { filter: none; }",
    noVar: ".in-halo::after { backdrop-filter: blur(28px) saturate(1.7); }",
    noMask: ".in-halo::after { mask-image: none; }",
    noHole: ".in-halo::after { mask-composite: add; mask-clip: border-box; }",
    plain:
      ".in-halo { filter: none; } .in-halo::after { mask-image: none; backdrop-filter: blur(28px); }",
    prefixed:
      ".in-halo { filter: none; } .in-halo::after { mask-image: none; -webkit-backdrop-filter: blur(28px); backdrop-filter: blur(28px); }",
    rootByOpacity: ".in-halo { filter: none; opacity: 0.999; }",
  };
  for (const [name, css] of Object.entries(variants)) {
    await page.goto(withCss("halo", css));
    const el = page.locator("#halo-swatch");
    await el.scrollIntoViewIfNeeded();
    const box = await el.boundingBox();
    if (!box) continue;
    const at = await pixels(page);
    const mid = box.y + box.height / 2;
    out[name] = {
      left6: at(box.x - 6, mid),
      left20: at(box.x - 20, mid),
      left50: at(box.x - 50, mid),
      left80: at(box.x - 80, mid),
      inside2: at(box.x + 2, mid),
      centre: at(box.x + box.width / 2, mid),
    };
  }
  await page.goto("/halo");
  out.styles = await pseudo(page.locator("#halo-swatch"), "::after", [
    "backdrop-filter",
    "-webkit-backdrop-filter",
    "mask-image",
    "mask-clip",
    "mask-composite",
    "border-radius",
    "top",
    "padding-top",
    "width",
    "display",
  ]);
  out.host = await page.locator("#halo-swatch").evaluate((node) => ({
    filter: getComputedStyle(node).filter,
    display: getComputedStyle(node).display,
  }));
  out.supports = await page.evaluate(() => ({
    backdrop: CSS.supports("backdrop-filter: blur(4px)"),
    webkitBackdrop: CSS.supports("-webkit-backdrop-filter: blur(4px)"),
    exclude: CSS.supports("mask-composite: exclude"),
  }));
  console.log("PROBE-HALO " + JSON.stringify(out));
});
