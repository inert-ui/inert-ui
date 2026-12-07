import { component } from "./describe.ts";
import * as standards from "./standards.ts";

export default component({
  name: "Badge",
  standards: standards.badge,
  kind: "native",
  summary: "A small label, such as a status or a count.",
  element: "span",
  class: "in-badge",
  css: "badge.css",
});
