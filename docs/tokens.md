# Optional tokens

Written by `pnpm tokens` from the stylesheets in `css/`. Do not edit it by hand: a test fails when it and the CSS disagree.

The 40 system tokens in `css/tokens.css` set the whole look, and [DESIGN.md](../DESIGN.md) describes them. The tokens here are not defined anywhere. A stylesheet reads one with its fallback written beside it, `var(--in-overlay, var(--in-surface))`, so setting one changes that one thing and leaving it changes nothing.

Set them where you set the 40: on `:root`, or on any element to change what is inside it.

## Role tokens

Read by more than one component.

| Token | What it sets | Until it is set | Read by |
| --- | --- | --- | --- |
| `--in-backdrop-blur` | How much the page is blurred behind a Dialog with the blurred backdrop. | `calc(var(--in-space) * 2)` | dialog |
| `--in-duration-slow` | How long a state takes to leave, and how long a large surface or a sliding thumb takes to move. | `calc(var(--in-duration) * 2.5)` | breadcrumb, calendar, checkbox, control, details, dialog, drawer, menu, meter, multiselect, pagination, radio, segmented, select, switch, table, tabs, toast, toggle |
| `--in-heading-font` | The typeface of titles: Dialog, Card, Alert, Toast, Empty. | `var(--in-font)` | alert, card, dialog, empty, toast |
| `--in-heading-weight` | The weight of those titles. | `600` | alert, card, dialog, empty, toast |
| `--in-info` | The colour of the `info` tone of an Alert and a Toast. | `var(--in-accent)` | alert, toast |
| `--in-motion` | How much things move. `0` turns movement off and keeps the fades; reduced motion sets it to `0` on every component. | `1` | button, checkbox, details, dialog, drawer, mark, meter, multiselect, popover, radio, segmented, select, switch, tabs, toast, toggle, tooltip |
| `--in-overlay` | The ground of everything that floats over the page: Popover, Menu, Tooltip, the Select's list, Dialog, Toast. | `var(--in-surface)` | dialog, popover, select, toast, tooltip |
| `--in-press` | How far a pressed control shrinks, as a share of its size. `0` for none. | `0.03` | button, dialog, mark, toast, toggle |
| `--in-sheet-height` | How tall a sheet may be: a Dialog or a Drawer on a narrow screen, and a Drawer at the bottom. Past it the content scrolls. | `75dvb` | dialog, drawer |

## Component tokens

Each belongs to the component it is named after.

| Token | Until it is set | Read by |
| --- | --- | --- |
| `--in-alert-padding` | `calc(var(--in-space) * 3 * var(--in-density)) calc(var(--in-space) * 4 * var(--in-density))` | alert |
| `--in-alert-radius` | `var(--in-radius)` | alert |
| `--in-alert-tone` | `var(--in-border)` | alert |
| `--in-button-radius` | `var(--in-radius)` | button-group, button |
| `--in-button-shadow` | `var(--in-shadow-sm)` | button |
| `--in-card-bg` | `var(--in-surface)` | card |
| `--in-card-padding` | `calc(var(--in-space) * 6 * var(--in-density))` | card |
| `--in-card-radius` | `var(--in-radius-lg)` | card |
| `--in-card-shadow` | `var(--in-shadow-sm)` | card |
| `--in-dialog-bg` | `var(--in-overlay, var(--in-surface))` | dialog |
| `--in-dialog-footer-bg` | `color-mix(in oklab, var(--in-overlay, var(--in-surface)), var(--in-fill))` | dialog |
| `--in-dialog-padding` | `calc(var(--in-space) * 6 * var(--in-density))` | dialog |
| `--in-dialog-radius` | `var(--in-radius-lg)` | dialog, drawer |
| `--in-dialog-shadow` | `var(--in-shadow-lg)` | dialog |
| `--in-dialog-title-size` | `calc(var(--in-text-lg) * 1.125)` | dialog |
| `--in-dialog-title-weight` | `var(--in-heading-weight, 600)` | dialog |
| `--in-dialog-width` | `var(--in-measure)` | dialog |
| `--in-drawer-width` | `calc(var(--in-measure) * 0.6)` | drawer |
| `--in-empty-radius` | `var(--in-radius-lg)` | empty |
| `--in-hover-card-width` | `calc(var(--in-measure) * 0.625)` | hover-card |
| `--in-input-bg` | `var(--in-surface)` | input, select |
| `--in-input-border` | `var(--in-border)` | input-group, input, select |
| `--in-meter-fair` | `var(--in-warning)` | meter |
| `--in-meter-good` | `var(--in-success)` | meter |
| `--in-meter-poor` | `var(--in-danger)` | meter |
| `--in-meter-radius` | `var(--in-radius)` | meter |
| `--in-meter-size` | `calc(var(--in-space) * 2)` | meter |
| `--in-popover-bg` | `var(--in-overlay, var(--in-surface))` | popover, select, tooltip |
| `--in-popover-padding` | `calc(var(--in-space) * 3 * var(--in-density))` | popover |
| `--in-popover-radius` | `var(--in-radius)` | popover, tooltip |
| `--in-popover-shadow` | `var(--in-shadow)` | popover, select, tooltip |
| `--in-popover-width` | `var(--in-measure)` | popover |
| `--in-scroll-area-fade` | `calc(var(--in-control) * 1.5)` | scroll-area |
| `--in-scroll-area-height` | `calc(var(--in-control) * 8)` | scroll-area |
| `--in-segmented-bg` | `var(--in-fill)` | segmented |
| `--in-segmented-radius` | `var(--in-radius)` | segmented |
| `--in-segmented-thumb` | `var(--in-surface)` | segmented |
| `--in-slider-left` | `var(--in-fg)` | slider |
| `--in-slider-right` | `var(--in-fill)` | slider |
| `--in-slider-thumb` | `calc(var(--in-space) * 4)` | slider |
| `--in-slider-track` | `var(--in-space)` | slider |
| `--in-slider-width` | `calc(var(--in-measure) / 2)` | slider |
| `--in-tabs-gap` | `calc(var(--in-space) * 4 * var(--in-density))` | tabs |
| `--in-tabs-indicator` | `var(--in-accent)` | tabs |
| `--in-toast-bg` | `var(--in-overlay, var(--in-surface))` | toast |
| `--in-toast-life` | `calc(var(--in-duration) * 40)` | toast |
| `--in-toast-padding` | `calc(var(--in-space) * 3 * var(--in-density)) calc(var(--in-space) * 4 * var(--in-density))` | toast |
| `--in-toast-radius` | `var(--in-radius-lg)` | toast |
| `--in-toast-shadow` | `var(--in-shadow)` | toast |
| `--in-toast-tone` | `var(--in-border)` | toast |
| `--in-toast-width` | `calc(var(--in-measure) * 0.75)` | toast |
| `--in-toggle-radius` | `var(--in-radius)` | toggle |
| `--in-tooltip-width` | `calc(var(--in-measure) / 2)` | tooltip |
