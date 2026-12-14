// Temporary: numbers from each engine, to see what differs. Removed before this is merged.
import { test } from "@playwright/test";
import { pixels } from "./support.ts";

/** How much of full red is at a pixel, from 0 to 100, over a white page. */
const share = ([red, green]: [number, number, number]): number =>
  Math.round(((red - green) / 196) * 100);

const paint = "position:absolute;background:#e11d48;";
const fade = "linear-gradient(to right,#000,transparent)";

// Each is the markup inside a 200 by 100 box.
const cases: Record<string, string> = {
  // One element: blurred and masked at once.
  same: `<i style="${paint}inset:-40px;padding:40px;filter:blur(40px);mask-image:${fade};mask-origin:content-box;mask-clip:content-box;mask-repeat:no-repeat"></i>`,
  // Two elements: the outer masks what the inner blurred.
  nested: `<b style="position:absolute;inset:0;mask-image:${fade}"><i style="${paint}inset:-40px;filter:blur(40px)"></i></b>`,
  nestedFull: `<b style="position:absolute;inset:0;mask-image:linear-gradient(#000,#000)"><i style="${paint}inset:-40px;filter:blur(40px)"></i></b>`,
  nestedPseudo: `<b class="light"></b>`,
  nestedPseudoBehind: `<div style="position:absolute;inset:0;isolation:isolate;overflow:clip"><b class="light" style="z-index:-1"></b>text</div>`,
  // One element, with a mask that covers the overscan too.
  wide: `<i style="${paint}inset:-40px;filter:blur(40px);mask-image:linear-gradient(to right,#000 40px,transparent calc(100% - 40px))"></i>`,
  // Does a clip path cut what the blur reads, as a mask does?
  clipPath: `<i style="${paint}inset:-40px;filter:blur(40px);clip-path:inset(40px)"></i>`,
  // And the unmasked blur, to compare.
  plain: `<i style="${paint}inset:-40px;filter:blur(40px)"></i>`,
};

const cell = (index: number) => ({
  x: 120 + (index % 3) * 420,
  y: 120 + Math.floor(index / 3) * 300,
});

test("probe: one element or two", async ({ page, browserName }) => {
  await page.setViewportSize({ width: 1300, height: 1000 });
  const boxes = Object.values(cases)
    .map((inside, index) => {
      const { x, y } = cell(index);
      return `<div style="position:absolute;left:${String(x)}px;top:${String(y)}px;width:200px;height:100px">${inside}</div>`;
    })
    .join("");
  const css = `.light{position:absolute;inset:0;mask-image:${fade}}.light::before{content:"";${paint}inset:-40px;filter:blur(40px)}`;
  await page.setContent(
    `<!doctype html><style>${css}</style><body style="margin:0;background:#fff">${boxes}</body>`,
  );
  const at = await pixels(page);
  const out: Record<string, unknown> = {};
  Object.keys(cases).forEach((name, index) => {
    const { x, y } = cell(index);
    const p = (dx: number, dy: number) => share(at(x + dx, y + dy));
    out[name] = {
      corner: p(3, 3),
      row: [p(10, 50), p(50, 50), p(100, 50), p(150, 50), p(190, 50)],
      top: [p(10, 5), p(50, 5), p(100, 5), p(150, 5)],
      outLeft: p(-10, 50),
      outTop: p(100, -10),
    };
  });
  console.log(`PROBE-NEST ${browserName} ${JSON.stringify(out)}`);
});
