import { expect, type Page } from "@playwright/test";

/**
 * Console errors, warnings and uncaught exceptions, collected from before the
 * page loads. A browser asks for /favicon.ico by itself and the apps have none,
 * so that one is not a problem.
 */
export function watch(page: Page): string[] {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (message.type() !== "error" && message.type() !== "warning") return;
    if (message.location().url.endsWith("/favicon.ico")) return;
    problems.push(message.text());
  });
  page.on("pageerror", (error) => problems.push(String(error)));
  return problems;
}

/**
 * Waits until the app has taken the page over. What is typed before hydration
 * has no callback to reach, and nothing types it again, so typing once is a
 * race that a slow machine loses. This types until a callback answers.
 */
export async function hydrated(page: Page): Promise<void> {
  await expect(async () => {
    await page.getByLabel("Name").fill("x");
    await expect(page.locator("#name")).toHaveText("x", { timeout: 500 });
  }).toPass();
}
