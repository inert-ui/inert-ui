import { component, type Variant } from "./describe.ts";
import * as standards from "./standards.ts";

// Components that only place what is inside them. They draw nothing.

/** The space between things, on a Grid and a Stack. */
const gap = (between: string): Variant => ({
  values: ["none", "sm", "lg", "xl"],
  doc: `The space between ${between}: \`none\`, \`sm\`, \`lg\` or \`xl\`. Defaults to \`--in-gap\`, one rem unless it is set.`,
});

export default [
  component({
    name: "Grid",
    standards: standards.grid,
    kind: "native",
    summary:
      'Equal columns that fit the room there is, with no breakpoints. A column is never narrower than a minimum, and drops to the next row when it would be, down to one column on a phone. `data-span="full"` on anything inside lays it across every column.',
    element: "div",
    class: "in-grid",
    css: "grid.css",
    variants: {
      inCols: {
        values: ["1", "2", "3", "4", "5", "6"],
        whole: true,
        doc: "The most columns there may be: a whole number, `1` or more. Fewer are shown while they would be narrower than the minimum. Without it there are as many as fit, and they stretch to fill the row. A count above `6` needs a browser that reads an attribute as a number. For one that does not, set `--in-grid-cols` to the same count.",
      },
      inMin: {
        values: ["none", "sm", "lg"],
        doc: "The narrowest a column may be: `sm` for small tiles, `lg` for wide ones, or `none` to keep the count of `inCols` at any width. Defaults to a width that suits a Card; `--in-grid-min` sets any other.",
      },
      inGap: gap("columns and rows"),
      inAlign: {
        values: ["start", "center", "end"],
        doc: "Where things sit in a row that is taller than they are: `start`, `center` or `end`. Defaults to making them all as tall as the row.",
      },
    },
  }),
  component({
    name: "Stack",
    standards: standards.stack,
    kind: "native",
    summary:
      'Things one after another with the same space between them: down the page, or with `inDirection="row"` along a line that wraps when it runs out of room. The gap is the only space: what is inside loses its own margins.',
    element: "div",
    class: "in-stack",
    css: "stack.css",
    variants: {
      inDirection: {
        values: ["row"],
        doc: "The direction the stack runs in: `row` for side by side, centred on each other and wrapping. Defaults to down the page.",
      },
      inGap: gap("the things in the stack"),
      inAlign: {
        values: ["start", "center", "end", "stretch", "baseline"],
        doc: "Where things sit across the stack's direction: `start`, `center`, `end`, `stretch` or `baseline`. Defaults to `stretch` down the page and `center` in a row.",
      },
      inJustify: {
        values: ["center", "end", "between"],
        doc: "Where things sit along the stack's direction when there is room to spare: `center`, `end`, or `between` to push the first and the last to the ends. Defaults to the start.",
      },
    },
  }),
  component({
    name: "Container",
    standards: standards.container,
    kind: "native",
    summary:
      "The width of a page: centred, no wider than is comfortable, with room at the sides so that nothing touches the edge of a phone.",
    element: "div",
    class: "in-container",
    css: "container.css",
    variants: {
      inSize: {
        values: ["sm", "lg", "full"],
        doc: "The widest the container may be: `sm` for a form or an article, `lg` for a wide screen, or `full` for no limit, with the room at the sides kept. `--in-container-width` sets any other.",
      },
    },
  }),
  component({
    name: "AspectRatio",
    standards: standards.aspectRatio,
    kind: "native",
    summary:
      "A box that keeps its shape: as wide as the room it has and as tall as its ratio says. A picture, a video or a frame inside fills it and is cropped to fit, so nothing moves when it loads.",
    element: "div",
    class: "in-aspect-ratio",
    css: "aspect-ratio.css",
    variants: {
      inRatio: {
        values: ["1/1", "4/3", "3/2", "16/9", "21/9", "3/4", "9/16"],
        doc: "The shape of the box, as width to height: `1/1`, `4/3`, `3/2`, `16/9`, `21/9`, `3/4` or `9/16`. Defaults to `16/9`; `--in-aspect-ratio` sets any other.",
      },
    },
  }),
];
