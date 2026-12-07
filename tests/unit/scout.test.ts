// The scout's data, on a made-up copy of the web-features data: what shipped
// under a component that exists is reported with the component it touches.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, test } from "vitest";
import { root } from "../../scripts/paths.ts";
import { LIMITS } from "../../scripts/scout-watch.ts";

const shipped = (keys: string[], chrome: string) => ({
  kind: "feature",
  compat_features: keys,
  status: {
    baseline: false,
    support: { chrome },
    by_compat_key: Object.fromEntries(keys.map((key) => [key, { support: { chrome } }])),
  },
});

const data = {
  browsers: {
    chrome: {
      releases: [
        { version: "100", date: "2022-03-29" },
        { version: "160", date: "2026-02-01" },
      ],
    },
    safari: { releases: [{ version: "26.2", date: "2025-12-12" }] },
  },
  features: {
    "date-input-picker": {
      name: "Styled date picker",
      ...shipped(["html.elements.input.type_date.picker", "css.selectors.picker.date"], "160"),
    },
    "color-input-alpha": {
      name: "Alpha in a colour input",
      ...shipped(["html.elements.input.type_color.alpha"], "160"),
    },
    "dialog-long-ago": {
      name: "Something of a dialog",
      ...shipped(["html.elements.dialog.something"], "100"),
    },
  },
};

function scout(): string {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "scout-")), "data.json");
  fs.writeFileSync(file, JSON.stringify(data));
  const out = execFileSync("node", ["scripts/scout.ts", "--data", file, "--since", "2026-01-01"], {
    cwd: root,
    encoding: "utf8",
  });
  return out.slice(out.indexOf("### Existing components"));
}

test("what shipped under an existing component is listed with what it touches", () => {
  const report = scout();
  expect(report).toContain(
    "**Styled date picker** (`date-input-picker`): Chrome 160, Safari no, Firefox no. New in Chrome 160.",
  );
  // The date input is the DatePicker's; `::picker()` is used by the Select's stylesheet.
  expect(report).toContain("  - In the markup of: date-picker\n");
  expect(report).toContain("  - In the styles of: `css/select.css`\n");
  expect(report).toContain("  - Names a limit of: DatePicker; Calendar\n");
});

test("another type of input, and what shipped before the period, are left out", () => {
  const report = scout();
  expect(report).not.toContain("color-input-alpha");
  expect(report).not.toContain("dialog-long-ago");
});

test("every limit names a component and has words to look for", () => {
  for (const limit of LIMITS) {
    expect(limit.component).not.toBe("");
    expect(limit.limit.length, limit.component).toBeGreaterThan(40);
    expect(limit.words.length, limit.component).toBeGreaterThan(0);
    for (const word of limit.words) expect(word, limit.component).toMatch(/^[a-z]+$/);
  }
});
