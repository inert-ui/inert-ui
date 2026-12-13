// How big the library's stylesheet is, measured from the built file, so a page
// that states it cannot go stale.
import { gzipSync } from "node:zlib";
import css from "inert-ui/min.css?raw";

/** The minified stylesheet, gzipped, in kB and rounded: "17". */
export const gzipped = String(Math.round(gzipSync(css).length / 1000));
