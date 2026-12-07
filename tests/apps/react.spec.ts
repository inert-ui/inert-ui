// Vite and React, rendered on the server and hydrated.
import { expect, test } from "@playwright/test";

test("React marks the page hydrated", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
});
