# Consumer Adapters

## Plain CSS And Astro

Use the complete contract when the global reset is desired:

```css
@import "@openclaw/carapace";
```

For a controlled migration, import `tokens.css`, `themes.css`, and
`typography.css`, then `components.css`. Retain consumer-specific layout CSS.
Theme switching remains application-owned. Existing public sites use `html[data-theme="light"|"dark"]`; new integrations
should also expose `html[data-theme-resolved="light"|"dark"]`. This is an
additive root-level mode signal, not a requirement to migrate existing sites.

Product applications may additionally import the opt-in candidate layers.
Include `themes/product.css` only when adopting its transitional theme; hosts
with their own theme system should retain their semantic token bridge instead:

```css
@import "@openclaw/carapace/themes/product.css";
@import "@openclaw/carapace/candidate/controls.css";
@import "@openclaw/carapace/candidate/feedback.css";
@import "@openclaw/carapace/candidate/application.css";
```

Use the application layer for shell, pane, and settings anatomy. Keep routes,
data, persistence, and framework behavior local.

## Tailwind 4

For the ClawHub transitional adapter, import in this order. Other consumers
should omit adapters they do not use:

```css
@import "@openclaw/carapace/tokens.css";
@import "@openclaw/carapace/themes.css";
@import "@openclaw/carapace/typography.css";
@import "@openclaw/carapace/components.css";
@import "@openclaw/carapace/themes/product.css";
@import "@openclaw/carapace/compat/clawhub.css";
@import "@openclaw/carapace/tailwind.css";
```

The Tailwind adapter exposes theme utilities. `components.css` provides
framework-neutral classes; keep Radix, React, route, and product behavior in the
consumer.

## Host-owned themes and vendored CSS

OpenClaw Control UI at `67a158d9c57` uses Solid and vendors adapted CSS rather
than installing this package. `ui/src/styles/carapace-control-ui.css` records
source commit `6c38d2a9b558104957d581033bce5a127632d60e` and maps `--oc-*`
roles onto Control UI's colors, typography, geometry, and motion. It does not
import `themes/product.css`. Inspect each vendored file's provenance header and
local adaptations before replacing it or treating a difference as drift.

Theme attributes are consumer-specific. In Control UI, `data-theme` identifies
the family/mode (for example `tide-light`), `data-theme-mode` is resolved light
or dark, and `data-theme-resolved` mirrors that resolved mode. It also sets
`data-theme-id` and `data-theme-mascot`, but not `data-theme-family`. ClawHub's
`data-theme-mode` can instead be `system`. Read the host's theme writer and
selectors; do not interpret these attributes interchangeably or assume that
`[data-theme="light"]` covers every light family. Control UI's bridge selects
`[data-theme-resolved="light"]` as well. Shared component rules recognize root-level resolved mode. In the retained
v0.6.3 runtime, the product adapter requires `html[data-theme="light"]` or
`[data-theme-family="claw"][data-theme-resolved="light"]`; standalone root-level
resolved-mode support in that adapter is a newer upstream change. Palette rules in `themes.css` remain unchanged: hosts own their
colors and should retain their bridge without importing the product adapter.
A nested resolved-mode attribute on its own does not select the new root-only
path; the legacy ClawHub family-scoped selector retains its existing scope.

## Component ownership

Overlays, menus, dialogs, sheets, tabs, icon buttons, radio fields, and Sensitive
Input remain host-owned where their `oc-` names overlap the Lab. Neither the
Lab nor a single consumer defines canonical anatomy. Do not copy or promote
these styles into distributed CSS until two shipping consumers agree on the
interface and behavior. See the [ownership table](https://github.com/openclaw/carapace/blob/c4f71a0e17309111384fad995485319b90570e41/docs/package-reference.md#consumer-owned-component-names)
and [consumer-owned.json](https://github.com/openclaw/carapace/blob/c4f71a0e17309111384fad995485319b90570e41/contracts/consumer-owned.json). In particular, preserve each host's
Sensitive Input composition and security behavior during a CSS migration.

## Host token adaptations

Keep Carapace's shared radius and motion defaults when starting a new surface.
For an existing host, retain its geometry, corner-shape, selected-state tokens,
and motion bridge unless deliberately migrating that product's design.
Hover and persistent selection are different states; do not infer shared
selection roles from a hover fallback. New shared roles require independent
consumer evidence and theme coverage. The [token ownership contract](https://github.com/openclaw/carapace/blob/c4f71a0e17309111384fad995485319b90570e41/docs/package-reference.md#host-geometry-selection-and-motion)
records the Control UI decisions and the unchanged Carapace defaults.

## Native macOS

Map the shared application anatomy to SwiftUI and AppKit instead of importing
the CSS. Preserve native title bars, materials, window sizing, sheets, keyboard
commands, focus behavior, and accessibility semantics. Align hierarchy,
spacing roles, control intent, and status meaning rather than web-specific
markup.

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

Pin installed runtime CSS to an immutable Git tag. For vendored CSS, retain the
source commit and local adaptations per file. Agent guidance follows this
repository's default branch independently of the runtime pin. A dependency
update or vendored refresh still needs consumer migration and visual validation.
