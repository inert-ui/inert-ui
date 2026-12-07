import { expect, test } from "@playwright/test";
import { style } from "./support.ts";

test.beforeEach(async ({ page }) => {
  await page.goto("/field");
});

test("no error shows before the user touches the field", async ({ page }) => {
  await expect(page.locator("#email-field .in-error")).toBeHidden();
});

test("an invalid value shows the error after leaving the field, and clears when fixed", async ({
  page,
}) => {
  const email = page.locator("#email");
  const error = page.locator("#email-field .in-error");
  const invalidBorder = await style(page.locator("#username"), "border-top-color");

  await email.fill("vlad@");
  await expect(error, "not while typing").toBeHidden();
  await page.locator("#name").focus();
  await expect(error).toBeVisible();
  await expect(email).toHaveCSS("border-top-color", invalidBorder);

  await email.fill("vlad@example.com");
  await page.locator("#name").focus();
  await expect(error).toBeHidden();
});

test("the browser blocks an empty required field on submit", async ({ page }) => {
  await page.locator("#save").click();
  await expect(page.locator("#email-field .in-error")).toBeVisible();
  expect(page.url(), "the form must not submit").not.toContain("?");
});

test("a valid form submits its values", async ({ page }) => {
  await page.locator("#email").fill("vlad@example.com");
  await page.locator("#name").fill("Vlad");
  await page.locator("#save").click();
  await page.waitForURL(/\?/);
  const query = new URL(page.url()).searchParams;
  expect(query.get("email")).toBe("vlad@example.com");
  expect(query.get("name")).toBe("Vlad");
});

test("a server error is visible on load, linked, and looks like a client error", async ({
  page,
}) => {
  const serverError = page.locator("#username-error");
  await expect(serverError).toBeVisible();
  await expect(page.locator("#username")).toHaveAttribute("aria-describedby", "username-error");

  await page.locator("#email").fill("x");
  await page.locator("#name").focus();
  const clientError = page.locator("#email-field .in-error");
  await expect(clientError).toHaveCSS("color", await style(serverError, "color"));
  await expect(page.locator("#email")).toHaveCSS(
    "border-top-color",
    await style(page.locator("#username"), "border-top-color"),
  );
});

test("the client message is not linked, so a valid field announces no error", async ({ page }) => {
  await expect(page.locator("#email")).toHaveAttribute("aria-describedby", "email-hint");
  await expect(page.locator("#email-field .in-error")).not.toHaveAttribute("id");
});

test("clicking a label focuses its control", async ({ page }) => {
  await page.locator('label[for="name"]').click();
  await expect(page.locator("#name")).toBeFocused();
});

test("a textarea grows with its content", async ({ page }) => {
  const bio = page.locator("#bio");
  const before = (await bio.boundingBox())?.height ?? 0;
  await bio.fill(Array(12).fill("line").join("\n"));
  await expect.poll(async () => (await bio.boundingBox())?.height ?? 0).toBeGreaterThan(before);
});

test("an empty textarea with no Field around it is as wide as its container", async ({ page }) => {
  const container = await page.locator("#bare").boundingBox();
  const notes = await page.locator("#notes").boundingBox();
  if (!container || !notes) throw new Error("not rendered");
  expect(Math.abs(notes.width - container.width)).toBeLessThan(1);
});
