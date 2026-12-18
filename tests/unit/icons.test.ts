// The icons of the Icon component live in three places: a file each in icons/,
// a rule each in css/icon.css, and a name each in the description. These keep
// the three in step.
import fs from "node:fs";
import path from "node:path";
import { expect, test } from "vitest";
import { descriptions } from "../../components/index.ts";
import { dataUrl, iconNames, iconsDir, withIcons } from "../../scripts/icons.ts";
import { cssDir, root } from "../../scripts/paths.ts";

const css = fs.readFileSync(path.join(cssDir, "icon.css"), "utf8");
const icon = descriptions.find((d) => d.name === "Icon");

test("css/icon.css is up to date with the files in icons/", () => {
  expect(css === withIcons(css), "run `pnpm icons` and commit css/icon.css").toBe(true);
});

test("the Icon component names every icon in icons/, and no other", () => {
  expect([...(icon?.variants?.inName?.values ?? [])].sort()).toEqual(iconNames());
});

test("an icon is drawn from its view box and its shapes, with nothing a stylesheet cannot hold", () => {
  const url = dataUrl(
    '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 -960 960 960"><path d="M0 0h1v1z" fill="#fff"/></svg>',
  );
  expect(url).toBe(
    `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 -960 960 960'%3E%3Cpath d='M0 0h1v1z' fill='%23fff'/%3E%3C/svg%3E")`,
  );
  expect(() => dataUrl("<svg></svg>")).toThrow();
  for (const name of iconNames()) {
    const made = dataUrl(fs.readFileSync(path.join(iconsDir, `${name}.svg`), "utf8"));
    // Between `url("` and `")` there is no character that would end the string or the URL early.
    expect(made.slice(5, -2), name).not.toMatch(/[<>#"]/);
  }
});

test("the icons are not part of the main stylesheet, and their licence ships with them", () => {
  const index = fs.readFileSync(path.join(cssDir, "index.css"), "utf8");
  expect(index).not.toContain("icon.css");
  const license = fs.readFileSync(path.join(iconsDir, "LICENSE"), "utf8");
  expect(license).toContain("Apache License");
  const files = (
    JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")) as {
      files: string[];
    }
  ).files;
  expect(files).toContain("icons/LICENSE");
});
