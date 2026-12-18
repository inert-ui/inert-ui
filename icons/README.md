# Icons

The icons the `Icon` component draws. Each file is one icon of [Material Symbols](https://fonts.google.com/icons) by Google: the Outlined style, weight 400, as the package `@material-symbols/svg-400` publishes it. The files are not changed.

Material Symbols are under the Apache License 2.0. A copy is in `LICENSE`, in this folder. The rest of inert-ui is under the MIT licence.

`css/icon.css` holds every icon as a mask, written from these files by `pnpm icons`. To add one:

1. Copy its SVG here, under the name Material Symbols gives it, such as `arrow_back.svg`.
2. Run `pnpm icons`.
3. Add the name to `inName` in `components/icon.ts`, and run `pnpm generate`.

A test fails while the folder, the stylesheet and the description disagree.
