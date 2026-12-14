// Temporary: numbers from each engine, to see what differs. Removed before this is merged.
import { test, type Page } from "@playwright/test";
import { pixels, withCss } from "./support.ts";

test.setTimeout(300_000);

/** How much of full red is at a pixel, from 0 to 100, over a white page. */
const share = ([red, green]: [number, number, number]): number =>
  Math.round(((red - green) / 196) * 100);

const cases: Record<string, { host?: string; child: string }> = {
  plainBlur: { child: "inset:-40px;filter:blur(40px)" },
  clipBlur: { host: "overflow:clip", child: "inset:-40px;filter:blur(40px)" },
  hiddenBlur: { host: "overflow:hidden", child: "inset:-40px;filter:blur(40px)" },
  clipBlurLayer: {
    host: "overflow:clip",
    child: "inset:-40px;filter:blur(40px);will-change:transform",
  },
  clipBlurZ: {
    host: "overflow:clip",
    child: "inset:-40px;filter:blur(40px);transform:translateZ(0)",
  },
  maskAfter: {
    child:
      "inset:-40px;padding:40px;filter:blur(40px);mask-image:linear-gradient(#000,#000);mask-origin:content-box;mask-clip:content-box;mask-repeat:no-repeat",
  },
  maskAfterLayer: {
    child:
      "inset:-40px;padding:40px;filter:blur(40px);mask-image:linear-gradient(#000,#000);mask-origin:content-box;mask-clip:content-box;mask-repeat:no-repeat;will-change:transform",
  },
  both: {
    host: "overflow:clip",
    child:
      "inset:-40px;padding:40px;filter:blur(40px);mask-image:linear-gradient(#000,#000);mask-origin:content-box;mask-clip:content-box;mask-repeat:no-repeat",
  },
  bothIsolated: {
    host: "overflow:clip;isolation:isolate",
    child:
      "z-index:-1;inset:-40px;padding:40px;filter:blur(40px);mask-image:linear-gradient(#000,#000);mask-origin:content-box;mask-clip:content-box;mask-repeat:no-repeat",
  },
  originContent: {
    child:
      "inset:-40px;padding:40px;mask-image:linear-gradient(to right,#000 25%,transparent 25%);mask-origin:content-box;mask-clip:content-box;mask-repeat:no-repeat",
  },
  sizeMask: {
    child:
      "inset:-40px;mask-image:linear-gradient(to right,#000 25%,transparent 25%);mask-size:calc(100% - 80px) calc(100% - 80px);mask-position:center;mask-repeat:no-repeat",
  },
  sizeMaskBlur: {
    host: "overflow:clip",
    child:
      "inset:-40px;filter:blur(40px);mask-image:linear-gradient(#000,#000);mask-size:calc(100% - 80px) calc(100% - 80px);mask-position:center;mask-repeat:no-repeat",
  },
  opacityOnly: { child: "inset:0;opacity:0.5" },
  backdrop: { child: "inset:0 50% 0 0;background:none;backdrop-filter:invert(1)" },
  backdropPrefixed: {
    child: "inset:0 50% 0 0;background:none;-webkit-backdrop-filter:invert(1)",
  },
};

const cell = (index: number) => ({
  x: 120 + (index % 3) * 420,
  y: 120 + Math.floor(index / 3) * 300,
});

test("probe: the parts, one at a time", async ({ page, browserName }) => {
  await page.setViewportSize({ width: 1300, height: 1640 });
  const boxes = Object.entries(cases)
    .map(([name, { host = "", child }], index) => {
      const { x, y } = cell(index);
      // The two backdrop cases have a red host, so there is something behind the child to invert.
      const back = name.startsWith("backdrop") ? "background:#e11d48;" : "";
      const paint = name.startsWith("backdrop") ? "" : "background:#e11d48;";
      return `<div style="position:absolute;left:${x}px;top:${y}px;width:200px;height:100px;${back}${host}"><div style="position:absolute;${paint}${child}"></div></div>`;
    })
    .join("");
  await page.setContent(`<!doctype html><body style="margin:0;background:#fff">${boxes}</body>`);
  const at = await pixels(page);
  const out: Record<string, unknown> = {};
  Object.keys(cases).forEach((name, index) => {
    const { x, y } = cell(index);
    const p = (dx: number, dy: number) => share(at(x + dx, y + dy));
    out[name] = {
      corner: p(3, 3),
      in10: p(10, 10),
      centre: p(100, 50),
      outLeft: p(-10, 50),
      outTop: p(100, -10),
      x20: p(20, 50),
      x40: p(40, 50),
      x60: p(60, 50),
      raw: at(x + 50, y + 50),
    };
  });
  console.log(`PROBE-PARTS ${browserName} ${JSON.stringify(out)}`);
});

const red = ".in-ambient { --in-ambient-strength: 1; --in-ambient-color: #e11d48; }";

const variants: Record<string, string> = {
  asIs: "",
  noMask: ".in-ambient::before { mask-image: none; }",
  noMaskNoBlur: ".in-ambient::before { mask-image: none; filter: none; }",
  maskOnly: ".in-ambient::before { filter: none; }",
  noOverscan: ".in-ambient::before { inset: 0; padding: 0; }",
  hostNoClip: ".in-ambient { overflow: visible; }",
  layer: ".in-ambient::before { will-change: transform; }",
  layerZ: ".in-ambient::before { transform: translateZ(0); }",
  hostClipPath: ".in-ambient { overflow: visible; clip-path: inset(0); }",
  sizeMask:
    ".in-ambient::before { mask-origin: border-box; mask-clip: border-box; mask-size: calc(100% - 2 * var(--in-ambient-spread)) calc(100% - 2 * var(--in-ambient-spread)); mask-position: center; }",
  blur20: ".in-ambient { --in-ambient-blur: 20px; }",
};

async function surface(
  page: Page,
  at: (x: number, y: number) => [number, number, number],
  id: string,
) {
  const box = await page.locator(id).boundingBox();
  if (!box) return null;
  const p = (x: number, y: number) => share(at(box.x + x, box.y + y));
  const w = box.width;
  const h = box.height;
  return {
    size: [Math.round(w), Math.round(h)],
    tl: p(6, 6),
    tr: p(w - 6, 6),
    bl: p(6, h - 6),
    br: p(w - 6, h - 6),
    top: [p(w * 0.1, 6), p(w * 0.25, 6), p(w * 0.5, 6), p(w * 0.75, 6)],
    mid: [p(w * 0.1, h / 2), p(w * 0.25, h / 2), p(w * 0.5, h / 2), p(w * 0.75, h / 2)],
  };
}

test("probe: ambient", async ({ page, browserName }) => {
  await page.setViewportSize({ width: 1000, height: 3200 });
  for (const [name, css] of Object.entries(variants)) {
    await page.goto(withCss("ambient", red + css));
    const at = await pixels(page);
    const out: Record<string, unknown> = {};
    for (const id of [
      "#to-bottom-end",
      "#to-top-start",
      "#ambient-spot",
      "#ambient-wash",
      "#ambient-cone",
      "#ambient-beam",
      "#ambient-inner",
    ]) {
      out[id] = await surface(page, at, id);
    }
    console.log(`PROBE-AMBIENT ${browserName} ${name} ${JSON.stringify(out)}`);
  }
  await page.goto(withCss("ambient", red));
  const styles = await page.locator("#ambient-spot").evaluate((node) => {
    const cs = getComputedStyle(node, "::before");
    const names = [
      "filter",
      "opacity",
      "mask-image",
      "mask-origin",
      "mask-clip",
      "mask-composite",
      "top",
      "padding-top",
      "width",
      "height",
      "background-image",
      "background-size",
      "transform-origin",
      "animation-name",
    ];
    return Object.fromEntries(names.map((name) => [name, cs.getPropertyValue(name).slice(0, 400)]));
  });
  console.log(`PROBE-STYLES ${browserName} ${JSON.stringify(styles)}`);
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  console.log(`PROBE-HEIGHT ${browserName} ${String(height)}`);
});
