// Where things live, and the one layer order every stylesheet declares.
import path from "node:path";
import { fileURLToPath } from "node:url";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const cssDir = path.join(root, "css");
export const htmlDir = path.join(root, "html");
/** One file per component: the least plain HTML that works, to copy and paste. */
export const snippetsDir = path.join(root, "snippets");
export const distDir = path.join(root, "dist");
export const themesDir = path.join(root, "themes");

/**
 * Lowest priority first.
 * - recipes: boxes shared by several components, such as the control height.
 * - components: a component's own rules.
 * - context: one component adjusting another inside it.
 */
export const LAYERS = ["tokens", "base", "recipes", "components", "context", "debug"] as const;
export type Layer = (typeof LAYERS)[number];

export const LAYER_STATEMENT = `@layer ${LAYERS.map((l) => `inert.${l}`).join(", ")};`;

/** Files a component stylesheet may import. Never another component. */
export const RECIPE_FILES: readonly string[] = ["control.css", "mark.css", "stretch.css"];
