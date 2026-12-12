// The theme proof: a stylesheet that sets tokens on :root and nothing else
// changes the whole look, and the guarantees still hold under it.
import { expect, test } from "@playwright/test";
import { height, style } from "./support.ts";

test("the theme changes shape, size, type and colour from tokens alone", async ({ page }) => {
  await page.goto("/controls");
  const row = page.locator("#size-md");
  const before = {
    radius: await style(row.locator("button.in-button"), "border-top-left-radius"),
    height: await height(row.locator("button.in-button")),
    font: await style(row.locator("button.in-button"), "font-family"),
    colour: await style(row.locator("button.in-button"), "border-top-color"),
  };
  await page.goto("/controls?theme=ledger");
  await expect(row.locator("button.in-button")).toHaveCSS("border-top-left-radius", "0px");
  expect(await height(row.locator("button.in-button"))).toBe(30);
  expect(await style(row.locator("button.in-button"), "font-family")).not.toBe(before.font);
  expect(await style(row.locator("button.in-button"), "border-top-color")).not.toBe(before.colour);
  expect(before.radius).not.toBe("0px");
  expect(before.height).toBe(36);
});

test("controls still share one height under the theme", async ({ page }) => {
  await page.goto("/controls?theme=ledger");
  for (const size of ["sm", "md", "lg"]) {
    const heights = await Promise.all((await page.locator(`#size-${size} > *`).all()).map(height));
    expect(new Set(heights).size, `${size}: ${heights.join(", ")}`).toBe(1);
  }
});

test("a dialog and a ticked checkbox take the theme too", async ({ page }) => {
  await page.goto("/dialog?theme=ledger");
  await page.locator("#open-delete").click();
  await expect(page.locator("#delete")).toHaveCSS("border-top-left-radius", "0px");
  await page.goto("/choice?theme=ledger");
  const ticked = await style(page.locator("#news"), "background-color");
  await page.goto("/choice");
  expect(await style(page.locator("#news"), "background-color")).not.toBe(ticked);
});

// Every test here runs with reduced motion. It turns movement off and keeps
// the fades, and a theme that sets its own motion tokens on :root must not
// bring the movement back.
test("reduced motion holds under a theme that sets its own duration", async ({ page }) => {
  for (const url of ["/dialog", "/dialog?theme=ledger"]) {
    await page.goto(url);
    const read = (selector: string, property: string) =>
      page
        .locator(selector)
        .evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), property);
    // The dial every distance and every moving duration is multiplied by.
    expect(await read("#open-edit", "--in-motion"), url).toBe("0");
    expect(await read("#edit", "--in-motion"), url).toBe("0");
    // So a closed dialog rests where it will open, at its full size. Only its opacity changes.
    expect(["0px", "0px 0px", "none"], url).toContain(await read("#edit", "translate"));
    expect(["1", "none"], url).toContain(await read("#edit", "scale"));
    expect(await read("#edit", "opacity"), url).toBe("0");
  }
});
