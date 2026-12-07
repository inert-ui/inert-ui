# Security

## Reporting a problem

Please report it privately: [open a security advisory](https://github.com/inert-ui/inert-ui/security/advisories/new) on this repository. Do not open a public issue.

Say what you found, how to reproduce it, and what it allows. You will get an answer within a week.

## What is in scope

- The published package: the stylesheets, the framework components and `inert-ui/shadow`.
- The site, inertui.dev.
- The workflows in `.github/`, including the bots.

## What the package does and does not do

- It has no runtime dependencies.
- By default it ships no client JavaScript. A component attaches a handler only when you pass it a callback.
- The components print the markup you give them. They do not sanitize it: content from your users is yours to escape, as with any element.
- Releases are published from CI with npm's trusted publishing, so each one carries a signed statement of the commit it was built from.

## Supported versions

The latest release.
