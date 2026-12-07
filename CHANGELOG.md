# Changelog

Until 1.0, a minor version may break. Each breaking change is marked.

## 0.1.0

Not released yet. The first release.

- **33 components** as plain HTML and CSS: Accordion, Alert, Avatar, Badge, Breadcrumb, Button, Calendar, Card, Checkbox, ConfirmDialog, DatePicker, Dialog, Drawer, Empty, Field, HoverCard, Input, Item, Kbd, Menu, the multi-select, Pagination, Popover, Progress, Radio, Select, Skeleton, Slider, Spinner, Switch, Table, Textarea, Tooltip. Each works with JavaScript disabled.
- **Typed components for React 19, Solid 2, Astro 7 and Svelte 5**, generated from one description each. One import brings the component and its styles. No component holds state or is a client component.
- **Opt-in callbacks**: `onInValueChange`, `onInCheckedChange`, `onInOpenChange`, `onInConfirm`, `onInCancel`. A handler is attached only when one is passed.
- **`inOpen`** on Dialog, Drawer and ConfirmDialog opens and closes the dialog from code, as a modal, for when no click decides. It is the one prop that needs JavaScript. In React it needs a client component; in Astro it is read once, when the page loads.
- **40 CSS variables** set the whole look. `themes/ledger.css` is a second theme in one `:root` block. `DESIGN.md` describes the default.
- **`inert-ui/shadow`** gives a web component's shadow root the stylesheet.
- **Plain HTML to copy** for every component, a cheatsheet, and a debug stylesheet that outlines wrong markup.
- **For agents:** eight skills, installed with `npx -y skills add inert-ui/inert-ui`.
- **Twelve recipes for htmx**, in an example app with typed `hx-` attributes and forms, and a kitchen sink in Next.js with no client component.
