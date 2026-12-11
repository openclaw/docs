# Consumer Adapters

This compatibility reference uses the legacy `@openclaw/design-system`
specifier so consumers that still install the old package keep building. If the consumer
manifest already installs `@openclaw/carapace`, use that package name for the
same exported paths.

For host-owned themes or vendored CSS, inspect provenance headers and local
`--oc-*` mappings; do not introduce a package dependency or `themes/product.css`
into a host that uses a token bridge. OpenClaw Control UI at `67a158d9c57` uses
Solid and vendors adapted CSS. Its `data-theme` can name a family such as
`tide-light`; `data-theme-mode` and `data-theme-resolved` carry the resolved mode,
and it does not set `data-theme-family`. Its bridge therefore also selects
`[data-theme-resolved="light"]`. This differs from ClawHub's attributes below;
read the consumer's theme writer before interpreting a selector.

## Plain CSS And Astro

Use the complete contract when the global reset is desired:

```css
@import "@openclaw/design-system";
```

For a controlled migration, import `tokens.css`, `themes.css`, and
`typography.css`, then `components.css`. Retain consumer-specific layout CSS.
Theme switching remains application-owned. The canonical public-site selector is
`html[data-theme="light"|"dark"]`.

## Tailwind 4

For consumers using the ClawHub transitional adapter, import in this order.
Omit theme and compatibility adapters the consumer does not use:

```css
@import "@openclaw/design-system/tokens.css";
@import "@openclaw/design-system/themes.css";
@import "@openclaw/design-system/typography.css";
@import "@openclaw/design-system/components.css";
@import "@openclaw/design-system/themes/product.css";
@import "@openclaw/design-system/compat/clawhub.css";
@import "@openclaw/design-system/tailwind.css";
```

The Tailwind adapter exposes theme utilities. `components.css` provides
framework-neutral classes; keep Radix, React, route, and product behavior in the
consumer.

The ClawHub compatibility adapter understands:

- `data-theme-family="claw"`
- `data-theme-resolved="light"|"dark"`
- `data-theme-mode="system"`
- the existing unprefixed token aliases

Remove aliases only after source search and browser validation prove that no
consumer uses them.

## Static Documentation Builders

Copy or resolve the focused CSS exports as build inputs. Import tokens, themes,
and typography before the docs shell CSS. Do not import `base.css` until the
generated navigation, prose, search, code, and Mermaid views have been compared
in a real browser.

## Versioning

Pin installed runtime CSS to an immutable Git tag, or record the source commit
for vendored assets. Agent guidance follows the default branch independently.
Migration and visual validation remain consumer responsibilities.
