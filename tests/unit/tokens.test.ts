// The optional tokens: read with a fallback, never declared. The list in
// docs/tokens.md is made from the CSS, and these keep the two in step.
import fs from "node:fs";
import path from "node:path";
import { expect, test } from "vitest";
import { root } from "../../scripts/paths.ts";
import { optionalTokens, ROLES, tokensDoc } from "../../scripts/tokens.ts";

const { tokens, conflicts } = optionalTokens();

test("an optional token has one fallback wherever it is read", () => {
  expect(conflicts).toEqual([]);
});

test("docs/tokens.md is up to date", () => {
  const onDisk = fs.readFileSync(path.join(root, "docs", "tokens.md"), "utf8");
  expect(onDisk === tokensDoc(), "run `pnpm tokens` and commit docs/tokens.md").toBe(true);
});

test("every role token says what it sets, and none is described that the CSS does not read", () => {
  const roles = tokens.filter((t) => t.kind === "role").map((t) => t.name);
  expect(roles.sort()).toEqual(Object.keys(ROLES).sort());
});

test("the scan finds what it is meant to find", () => {
  const overlay = tokens.find((t) => t.name === "--in-overlay");
  expect(overlay?.fallback).toBe("var(--in-surface)");
  expect(overlay?.readBy).toContain("popover");
  // A fallback that is itself a var() is read too.
  expect(tokens.find((t) => t.name === "--in-dialog-bg")?.fallback).toBe(
    "var(--in-overlay, var(--in-surface))",
  );
  // A property a stylesheet registers for its own use is not a token to set.
  expect(tokens.find((t) => t.name === "--in-scroll-area-top")).toBeUndefined();
});
