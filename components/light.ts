import { component } from "./describe.ts";
import * as standards from "./standards.ts";

// Components that draw light and nothing else. Both are decoration: what they
// hold reads the same without them.

export default [
  component({
    name: "Ambient",
    standards: standards.ambient,
    kind: "composed",
    summary:
      "A surface lit from one corner by the colours of a picture, or by one colour. Hand it the picture as `--in-ambient-image`, or a colour as `--in-ambient-color`; with neither the light is the accent colour. It draws only the light, behind what it holds.",
    element: "div",
    class: "in-ambient",
    css: "ambient.css",
    variants: {
      inShape: {
        values: ["cone", "spot", "beam", "wash"],
        doc: "The shape of the light: `cone` for a wedge from the corner, `spot` for light in every direction from it, `beam` for a straight shaft from corner to corner, or `wash` for the whole surface fading along the diagonal. Defaults to `cone`.",
      },
      inTo: {
        values: ["bottom-end", "bottom-start", "top-end", "top-start"],
        doc: "The corner the light travels to: `bottom-end`, `bottom-start`, `top-end` or `top-start`. It leaves the opposite corner. Defaults to `bottom-end`.",
      },
      inMotion: {
        values: ["still"],
        doc: "How the light moves: `still` holds it in place. Defaults to a slow drift, which reduced motion stops too.",
      },
    },
  }),
  component({
    name: "Halo",
    standards: standards.halo,
    kind: "composed",
    summary:
      "A ring of light around what it wraps, in that thing's own colours. It reads the pixels, so nothing is passed in, and it follows a picture, plain markup, an animation or a form control.",
    element: "div",
    class: "in-halo",
    css: "halo.css",
    variants: {
      inShape: {
        values: ["circle"],
        doc: "The shape of what is inside: `circle` for something round, such as an Avatar. Defaults to a box with the corners of `--in-halo-radius`.",
      },
    },
  }),
];
