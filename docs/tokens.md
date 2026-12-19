# Optional tokens

Written by `pnpm tokens` from the stylesheets in `css/`. Do not edit it by hand: a test fails when it and the CSS disagree.

The 40 system tokens in `css/tokens.css` set the whole look, and [DESIGN.md](../DESIGN.md) describes them. The tokens here are not defined anywhere. A stylesheet reads one with its fallback written beside it, `var(--in-overlay, var(--in-surface))`, so setting one changes that one thing and leaving it changes nothing.

Set them where you set the 40: on `:root`, or on any element to change what is inside it.

## Role tokens

Read by more than one component.

| Token | What it sets | Until it is set | Read by |
| --- | --- | --- | --- |
| `--in-backdrop-blur` | How much the page is blurred behind a Dialog with the blurred backdrop, and under a Navbar and a BottomNav. | `calc(var(--in-space) * 2)` | bottom-nav, dialog, navbar |
| `--in-duration-slow` | How long a state takes to leave, and how long a large surface or a sliding thumb takes to move. | `calc(var(--in-duration) * 2.5)` | bottom-nav, breadcrumb, calendar, checkbox, control, details, dialog, drawer, file-input, menu, meter, multiselect, navbar, number-field, otp-field, pagination, progress, radio, segmented, select, sidebar, steps, stretch, switch, table, tabs, toast, toggle, tree |
| `--in-gap` | The space between the things in a Grid and in a Stack. Their `sm`, `lg` and `xl` gaps are shares of it. | `calc(var(--in-space) * 4 * var(--in-density))` | grid, stack |
| `--in-heading-font` | The typeface of titles: Dialog, Card, Alert, Toast, Empty, the number of a Stat and the headings of Prose. | `var(--in-font)` | alert, card, dialog, empty, navbar, prose, stat, toast |
| `--in-heading-weight` | The weight of those titles, and of the name in a Navbar. | `600` | alert, card, dialog, empty, navbar, prose, stat, toast |
| `--in-info` | The colour of the `info` tone of an Alert and a Toast. | `var(--in-accent)` | alert, badge, toast |
| `--in-interest-delay` | How long a Tooltip and a HoverCard wait after the pointer or focus arrives before they open, where the browser opens them on hover. `0s` for at once. | `normal` | base |
| `--in-mobile` | The width below which a screen is a phone: a Dialog and a Drawer are a sheet, a Table that asks to be cards is, and its column of actions is left in its place. Set it on the root. | `48rem` | base |
| `--in-motion` | How much things move. `0` turns movement off and keeps the fades; reduced motion sets it to `0` on every component. | `1` | ambient, bottom-nav, button, checkbox, details, dialog, drawer, mark, meter, multiselect, navbar, pagination, popover, progress, radio, segmented, select, sidebar, skip-link, switch, tabs, toast, toggle, tooltip, tree |
| `--in-overlay` | The ground of everything that floats over the page: Popover, Menu, Tooltip, the Select's list, Dialog, Toast. | `var(--in-surface)` | bottom-nav, dialog, navbar, popover, select, toast, tooltip |
| `--in-press` | How far a pressed control shrinks, as a share of its size. `0` for none. | `0.03` | bottom-nav, button, dialog, mark, navbar, pagination, select, toast, toggle |
| `--in-press-shape` | How much the corners of a pressed Button tighten, as a share of its radius. `0` for none. | `0.35` | button |
| `--in-sheet-height` | How tall a sheet may be: a Dialog or a Drawer on a narrow screen, and a Drawer at the bottom. Past it the content scrolls. | `75dvb` | dialog, drawer |

## Component tokens

Each belongs to the component it is named after.

| Token | Until it is set | Read by |
| --- | --- | --- |
| `--in-alert-padding` | `calc(var(--in-space) * 3 * var(--in-density)) calc(var(--in-space) * 4 * var(--in-density))` | alert |
| `--in-alert-radius` | `var(--in-radius)` | alert |
| `--in-alert-tone` | `var(--in-border)` | alert |
| `--in-ambient-blur` | `calc(var(--in-space) * 20)` | ambient |
| `--in-ambient-color` | `var(--in-accent)` | ambient |
| `--in-ambient-image` | `linear-gradient(100deg, var(--in-ambient-tint), oklch(from var(--in-ambient-tint) calc(l + 0.1) c calc(h + 30)))` | ambient |
| `--in-ambient-pace` | `calc(var(--in-duration) * 170)` | ambient |
| `--in-ambient-saturate` | `1.5` | ambient |
| `--in-ambient-strength` | `0.5` | ambient |
| `--in-aspect-ratio` | `16 / 9` | aspect-ratio |
| `--in-aspect-ratio-fit` | `cover` | aspect-ratio |
| `--in-aspect-ratio-radius` | `var(--in-radius)` | aspect-ratio |
| `--in-badge-radius` | `var(--in-radius-lg)` | badge |
| `--in-badge-tone` | `var(--in-badge-tint)` | badge |
| `--in-bottom-nav-bg` | `var(--in-overlay, var(--in-surface))` | bottom-nav |
| `--in-bottom-nav-count` | `var(--in-danger)` | bottom-nav |
| `--in-bottom-nav-gap` | `calc(var(--in-space) * 3)` | bottom-nav |
| `--in-bottom-nav-radius` | `calc(var(--in-radius-lg) * 2)` | bottom-nav |
| `--in-bottom-nav-shadow` | `var(--in-shadow)` | bottom-nav |
| `--in-bottom-nav-tone` | `var(--in-accent)` | bottom-nav |
| `--in-bottom-nav-width` | `var(--in-measure)` | bottom-nav |
| `--in-button-radius` | `var(--in-radius)` | button-group, button |
| `--in-button-shadow` | `var(--in-shadow-sm)` | button |
| `--in-card-bg` | `var(--in-surface)` | card |
| `--in-card-padding` | `calc(var(--in-space) * 6 * var(--in-density))` | card |
| `--in-card-radius` | `var(--in-radius-lg)` | card, stretch |
| `--in-card-shadow` | `var(--in-shadow-sm)` | card |
| `--in-carousel-gap` | `calc(var(--in-space) * 4 * var(--in-density))` | carousel |
| `--in-carousel-show` | `1` | carousel |
| `--in-chat-bg` | `var(--in-fill)` | chat |
| `--in-chat-own` | `var(--in-accent)` | chat |
| `--in-chat-radius` | `calc(var(--in-radius-lg) * 1.5)` | chat |
| `--in-chat-width` | `calc(var(--in-measure) * 0.85)` | chat |
| `--in-container-padding` | `calc(var(--in-space) * 4 * var(--in-density))` | container |
| `--in-container-width` | `calc(var(--in-measure) * 2.25)` | container |
| `--in-description-list-term` | `fit-content(40%)` | description-list |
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
| `--in-file-input-width` | `var(--in-measure)` | file-input |
| `--in-grid-cols` | `12` | grid |
| `--in-grid-gap` | `var(--in-gap, calc(var(--in-space) * 4 * var(--in-density)))` | grid |
| `--in-grid-min` | `calc(var(--in-measure) * 0.4)` | grid |
| `--in-halo-blur` | `calc(var(--in-space) * 7)` | halo |
| `--in-halo-radius` | `var(--in-radius)` | halo |
| `--in-halo-saturate` | `1.7` | halo |
| `--in-hover-card-width` | `calc(var(--in-measure) * 0.625)` | hover-card |
| `--in-icon-size` | `var(--in-icon)` | icon |
| `--in-input-bg` | `var(--in-surface)` | input, select |
| `--in-input-border` | `var(--in-border)` | input-group, input, number-field, select |
| `--in-item-bleed` | `calc(var(--in-space) * 2)` | stretch |
| `--in-meter-fair` | `var(--in-warning)` | meter |
| `--in-meter-good` | `var(--in-success)` | meter |
| `--in-meter-poor` | `var(--in-danger)` | meter |
| `--in-meter-radius` | `var(--in-radius)` | meter |
| `--in-meter-size` | `calc(var(--in-space) * 2)` | meter |
| `--in-navbar-bg` | `color-mix(in oklab, var(--in-overlay, var(--in-surface)), transparent 12%)` | navbar |
| `--in-navbar-gap` | `calc(var(--in-space) * 3)` | navbar |
| `--in-navbar-height` | `calc(var(--in-control) * 1.5)` | navbar |
| `--in-navbar-menu-bg` | `var(--in-overlay, var(--in-surface))` | navbar |
| `--in-navbar-padding` | `calc(var(--in-space) * 3 * var(--in-density))` | navbar |
| `--in-navbar-radius` | `calc(var(--in-radius-lg) * 2)` | navbar |
| `--in-navbar-search-width` | `calc(var(--in-measure) * 0.75)` | navbar |
| `--in-navbar-shadow` | `var(--in-shadow)` | navbar |
| `--in-number-field-width` | `calc(var(--in-control) * 2.5)` | number-field |
| `--in-otp-field-bg` | `var(--in-fill)` | otp-field |
| `--in-otp-field-gap` | `calc(var(--in-space) * 1.5)` | otp-field |
| `--in-otp-field-length` | `6` | otp-field |
| `--in-otp-field-size` | `calc(var(--in-control) * 1.2)` | otp-field |
| `--in-pagination-current` | `var(--in-accent)` | pagination |
| `--in-pagination-radius` | `var(--in-radius)` | pagination |
| `--in-popover-bg` | `var(--in-overlay, var(--in-surface))` | popover, select, tooltip |
| `--in-popover-padding` | `calc(var(--in-space) * 3 * var(--in-density))` | popover |
| `--in-popover-radius` | `var(--in-radius)` | popover, tooltip |
| `--in-popover-shadow` | `var(--in-shadow)` | popover, select, tooltip |
| `--in-popover-width` | `var(--in-measure)` | popover |
| `--in-prose-gap` | `1.25em` | prose |
| `--in-prose-size` | `var(--in-text-lg)` | prose |
| `--in-prose-width` | `calc(var(--in-measure) * 1.25)` | prose |
| `--in-rating-count` | `5` | rating |
| `--in-rating-off` | `color-mix(in oklab, var(--in-fg-muted), transparent 70%)` | rating |
| `--in-rating-on` | `var(--in-warning)` | rating |
| `--in-rating-shape` | `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 2.6l2.75 6.05 6.6.72-4.92 4.46 1.36 6.5L12 17.04 6.21 20.33l1.36-6.5L2.65 9.37l6.6-.72z'/%3E%3C/svg%3E")` | rating |
| `--in-rating-size` | `calc(var(--in-icon) * 1.5)` | rating |
| `--in-scroll-area-fade` | `calc(var(--in-control) * 1.5)` | scroll-area |
| `--in-scroll-area-height` | `calc(var(--in-control) * 8)` | scroll-area |
| `--in-segmented-bg` | `var(--in-fill)` | segmented |
| `--in-segmented-radius` | `var(--in-radius)` | segmented |
| `--in-segmented-thumb` | `var(--in-surface)` | segmented |
| `--in-sidebar-bg` | `var(--in-surface)` | sidebar |
| `--in-sidebar-current` | `var(--in-fill)` | sidebar |
| `--in-sidebar-width` | `calc(var(--in-measure) / 2)` | sidebar |
| `--in-slider-left` | `var(--in-fg)` | slider |
| `--in-slider-right` | `var(--in-fill)` | slider |
| `--in-slider-thumb` | `calc(var(--in-space) * 4)` | slider |
| `--in-slider-track` | `var(--in-space)` | slider |
| `--in-slider-width` | `calc(var(--in-measure) / 2)` | slider |
| `--in-stack-gap` | `var(--in-gap, calc(var(--in-space) * 4 * var(--in-density)))` | stack |
| `--in-stat-down` | `var(--in-danger)` | stat |
| `--in-stat-icon-radius` | `var(--in-radius)` | stat |
| `--in-stat-icon-size` | `var(--in-control)` | stat |
| `--in-stat-icon-tone` | `var(--in-accent)` | stat |
| `--in-stat-size` | `calc(var(--in-text-lg) * 1.75)` | stat |
| `--in-stat-up` | `var(--in-success)` | stat |
| `--in-steps-size` | `calc(var(--in-control) * 0.8)` | steps |
| `--in-steps-tone` | `var(--in-accent)` | steps |
| `--in-table-bg` | `var(--in-bg)` | table |
| `--in-table-card-bg` | `var(--in-surface)` | table |
| `--in-table-card-radius` | `var(--in-radius-lg)` | table |
| `--in-table-card-shadow` | `var(--in-shadow-sm)` | table |
| `--in-tabs-gap` | `calc(var(--in-space) * 4 * var(--in-density))` | tabs |
| `--in-tabs-indicator` | `var(--in-accent)` | tabs |
| `--in-timeline-dot` | `calc(var(--in-space) * 2.5)` | timeline |
| `--in-timeline-tone` | `var(--in-fg-muted)` | timeline |
| `--in-toast-bg` | `var(--in-overlay, var(--in-surface))` | toast |
| `--in-toast-life` | `calc(var(--in-duration) * 40)` | toast |
| `--in-toast-padding` | `calc(var(--in-space) * 3 * var(--in-density)) calc(var(--in-space) * 4 * var(--in-density))` | toast |
| `--in-toast-radius` | `var(--in-radius-lg)` | toast |
| `--in-toast-shadow` | `var(--in-shadow)` | toast |
| `--in-toast-tone` | `var(--in-border)` | toast |
| `--in-toast-width` | `calc(var(--in-measure) * 0.75)` | toast |
| `--in-toggle-radius` | `var(--in-radius)` | toggle |
| `--in-tooltip-width` | `calc(var(--in-measure) / 2)` | tooltip |
| `--in-tree-indent` | `var(--in-icon)` | tree |
