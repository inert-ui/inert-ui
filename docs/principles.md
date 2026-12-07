# Principles

Written by Vlad Shulha, the author, on 26 Nov 2026. This is the governing doc. Where any other doc disagrees with it, this one wins.

## The ten principles

1. **Web standards define what we build, by default.** If the platform doesn't support it, we skip it. This keeps the library maintainable and stops it trying to do everything. The library's limitation is its main strength.
2. **Developer simplicity and "just works" is the main principle.** Inspired by Vite, Vue and Evan You, and by git. The less thinking, overhead and boilerplate, the better.
3. **Type support and DX are a priority too.**
4. **A scout agent** checks every two weeks for newly released platform features, to see whether new components can be built. Sources: https://html.spec.whatwg.org/, https://github.com/whatwg/html, https://blog.whatwg.org/, https://drafts.csswg.org/, https://www.w3.org/TR/
5. **Humans and agents are both a priority.** The library ships with skills and docs inside it by default. Reference for good skills: https://github.com/solidjs/solid/tree/main/documentation/solid-2.0
6. **The human README is simple and concise:** one main example, then specific examples that build on it, then the agent documentation layer.
7. **Applying and extending with JS callbacks should be as easy as using it on the server side.** For example, migrating from a single to a multi select with callbacks should be easy and common sense.
8. **The docs site is plain and simple.** Reference: https://ui.shadcn.com/
9. **Form validation: server and client validation are equal first-class citizens.**
10. **Be creative with implementation when needed.** If something isn't quite in the HTML/W3C spec but HTML and CSS can produce a legitimate-looking or legitimately-behaving component, go for it. It must be marked as such, by name or in the documentation.

## Clarifications

- **Principle 1** is the default and applies mostly to the scout. It does not retire the optional JS layer. The scout marks each potential component at one of three levels: native, enhanced or composed.
- **"Supported" means Baseline in current Chrome and Safari.** Firefox is optional.
- **Custom props are expected** where they make things possible. There is no need to be limited by what raw HTML lacks, such as `multiple` on a dropdown.
- **Anything that is not default HTML carries a clear marker**, so that neither a person nor an agent has to work out what is native. The marker is a prefix. See `conventions.md`.
- **The library's own default style is generic, in the way shadcn's is.** That is the point: it must be easy to customize to match any design system.
- **Home page and docs pages:** https://usgraphics.com/ is a rough guide for their look. It is not a spec, and it is not the look of the components.
- **"design.md"** means the styling must be easy for modern agentic development to consume, in the way the files on getdesign.md are: drop a DESIGN.md into a project and an agent can theme from it. Developers still get CSS variables to style with.
- **Control size:** buttons, inputs and comboboxes share one height. A fixed height can be limiting, so the guarantee may come from padding, font size, border and state control instead, as long as it holds.
- **Overview page:** the list of CSS variables that control everything is the third visible strength.
- **Principle 7 is general.** If a callback can be attached to a server-first modal, the same pattern must hold for the other components.
- **A callback prop on a component only makes sense when that component renders the thing being clicked.** A Dialog that forces no layout needs none; the developer puts the callback on their own button.
- **Built for agents and people** is one paradigm, taken from Solid, not a separate feature.
