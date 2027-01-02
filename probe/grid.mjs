// A probe, not part of the library: how many columns a Grid has for a value of
// data-cols, in engines older than typed attr(). It reads the Grid's
// stylesheet of pull request #73, copied beside this file.
import { readFileSync } from "node:fs";
import { chromium, firefox, webkit } from "playwright";

const tokens = readFileSync("tokens.css", "utf8");
const grid = readFileSync("grid.css", "utf8");

const cases = [
  ["data-cols=1", 'data-cols="1"', ""],
  ["data-cols=3", 'data-cols="3"', ""],
  ["data-cols=6", 'data-cols="6"', ""],
  ["data-cols=8", 'data-cols="8"', ""],
  ["data-cols=8, --in-grid-cols: 8", 'data-cols="8"', "--in-grid-cols: 8"],
  ["data-cols=8, --in-grid-cols: 5", 'data-cols="8"', "--in-grid-cols: 5"],
  ["data-cols=3, --in-grid-cols: 5", 'data-cols="3"', "--in-grid-cols: 5"],
  ["bare data-cols", "data-cols", ""],
  ["data-cols=auto", 'data-cols="auto"', ""],
];
const items = "<div>x</div>".repeat(40);
const body = cases
  .map(
    ([, attr, style], i) =>
      `<div class="in-grid" id="g${i}" ${attr} data-min="none" data-gap="none" style="${style}">${items}</div>`,
  )
  .join("\n");

for (const [name, engine] of [
  ["webkit", webkit],
  ["firefox", firefox],
  ["chromium", chromium],
]) {
  const browser = await engine.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  await page.setContent(`<style>${tokens}</style><style>${grid}</style>${body}`);
  // The functions below run in the page, where the window is the global object.
  const reads = await page.evaluate(() =>
    globalThis.CSS.supports("inline-size", "attr(data-cols type(<length>))"),
  );
  const counts = await page.evaluate(
    (n) =>
      Array.from(
        { length: n },
        (_, i) =>
          globalThis
            .getComputedStyle(globalThis.document.getElementById(`g${i}`))
            .gridTemplateColumns.split(" ").length,
      ),
    cases.length,
  );
  console.log(`== ${name} ${browser.version()}, reads an attribute as a number: ${reads}`);
  cases.forEach(([label], i) => console.log(`   ${label.padEnd(34)} ${counts[i]}`));
  await browser.close();
}
