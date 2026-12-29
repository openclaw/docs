# openclaw-docs

<!-- Keep README-owned media outside docs/**; docs/** is mirror output and sync prunes files absent from upstream source. -->
![OpenClaw Docs banner](.github/assets/readme-banner.jpg)

Website UI, translations and publishing for [docs.openclaw.ai](https://docs.openclaw.ai).

## Support

For official OpenClaw support, visit [community.openclaw.ai](https://community.openclaw.ai/). Use this repository's issues for reproducible problems with the docs website, renderer, translations, or publishing. Report security vulnerabilities through the project's private security reporting process, not the public support forum.

## Editing and translation

Change the renderer, search, UI and hosting here. Edit English pages and navigation in [openclaw/openclaw](https://github.com/openclaw/openclaw/tree/main/docs). Its `docs-sync-publish.yml` workflow copies them here and records the source revision in `.openclaw-sync/source.json`. R2 Pages publishes the sync commit independently of translation. Locale pages under `docs/<locale>/` are generated.

**Translate Incremental** batches source changes. **Translate Full** reconciles the selected locales weekly or on demand. Both use `x-i18n.source_hash` to select missing or changed pages. The finalizer publishes successful shards together, even if another shard fails. See the [translation workflow](docs/.i18n/translation-workflow.md) for artifacts and page retirements.

For a non-publishing sample, use `diagnostic_canary_only=true`. To onboard a locale after its source and publisher support land, run **Translate Full** from `main` with that locale and `canary_only=true`. The LINE canary also generates a missing homepage and getting-started page, validates the site and publishes the language menus. Existing locales keep the single-page canary.

## Static site build

- `scripts/docs-site/site-layout.css` adapts the community site's compact network header, ruled frame, connected panels, and footer to documentation. The full source section tree is available in the left sidebar, with native expandable groups. Desktop pages use the full browser width, with navigation on the left, a centered reading column, and the TOC on the right. The landing hero spans the area beside the sidebar; the article and TOC start together below it. Narrower layouts collapse the TOC and navigation. `hero-art.mjs` owns the shared ASCII artwork with reduced-motion and route cleanup. Shared semantic tokens and component foundations remain in `site-css.mjs`; structural panels are square, while controls retain rounded corners.
- `npm run docs:build` renders the synced Markdown and MDX-style docs into `dist/docs-site`.
- The release badge and homepage announcement follow the highest numeric stable English release page in the synced docs. Hidden, draft, unreleased and beta pages are excluded. English announcement text comes from that page's `summary`; no renderer version pin needs updating when a new release page is synced.
- `DOCS_SITE_RELEASE_LINKS=1`, set by the R2 workflow, adds a link under each page to its copy at the latest stable release tag. The build reads GitHub's latest published release independently of synced release notes, then lists the tag's `docs/` with Git. Pages missing from the tag and ClawHub pages get no link. Other builds stay offline and omit the links.
- English collection excludes top-level roots owned by published locales; each locale renders its own sources once, while nested or unrecognized directory names remain ordinary English paths.
- Search titles and summaries and LLM corpus headings follow the page renderer's YAML frontmatter rules. The English corpus excludes language directories at the docs root while retaining nested paths such as `guide/fr/topic`.
- Page-specific social preview images follow English navigation groups at every nesting depth.
- `npm run docs:build:r2` renders the full unpruned site and prepares `dist/docs-r2-manifest.json` for R2 upload.
- `npm run docs:r2:upload` uploads only changed R2 objects, reports cache hits/misses, and refuses to turn a broken remote manifest read into a full-tree reupload.
- Manual R2 refreshes audit objects before upload; unchanged objects remain cache hits, and transient HEAD failures fall back to the signed manifest. `R2_UPLOAD_PUT_ALL=1` is the emergency escape hatch for intentionally rewriting every object.
- `npm run docs:smoke` checks representative English and locale pages plus the Pagefind search bundle.
- `npm run docs:check` builds the site, runs smoke and visual checks, and syntax-checks the LLM corpus script. `make docs-check` prepares the R2 manifest and smoke-tests the build.
- Source indexing writes completion metadata and reports success only after the output stream finishes and its file closes successfully; write or close errors fail the build before those completion signals.
- Mermaid fences and `<Mermaid>` blocks render in the browser with the pinned Pele runtime, using the docs theme tokens without re-rendering on theme changes. Source Markdown and the expanded-diagram controls are unchanged; diagram links and images stay disabled. Layout follows Pele rather than Mermaid.
- The generated site includes the language picker and static full-text search via Pagefind.
- Navigation groups can nest recursively; sidebar links, section metadata, and desktop/mobile tab targets resolve to descendant pages at every depth.
- Cloudflare deploys `workers/docs-router.ts`, which serves slashless page URLs, English markdown responses for `.md` paths or `Accept: text/markdown`, and `/api/search` through the `DOCS_BUCKET` R2 binding.
- Cloudflare hosting details and limitations are documented in `CLOUDFLARE.md`.

Publish route probes, corpus smoke checks, Cloudflare token checks, and temporary R2 credential requests have a 30-second deadline so stalled connections reach the existing retry or fallback handling.

Signed R2 requests default to a 30-second per-request timeout. A stalled request
enters the existing retry loop. Set `R2_UPLOAD_FETCH_TIMEOUT_MS` to an integer
from 1 to 2147483647 milliseconds to raise that budget. The workflow job timeout
remains an outer limit.

## Local checks

CI uses Node 26. Install the locked dependencies with `npm ci` and the browsers with `npx playwright install --with-deps chromium webkit`. Run `npm test` for the renderer and Worker checks and `npm run test:i18n` for the translation control plane. The lockfile includes the MDX checker and its `tsx` loader.

To preview a page, run `npm run docs:build:preview -- --page start/getting-started` and then `make docs-serve`. You can repeat `--page`. The preview builds up to 30 English pages and links to the live site for unbuilt pages.

Append `-- --help` to a docs script to see its usage without building, writing files or uploading. Use `--page /` for the homepage. Omit unused selectors. Blank page names, locale targets, paths and upload scopes are errors. A named source checkout must exist. For a preview from another checkout, pass absolute `--source-root` and `--output-dir` paths together.

For R2, omit `R2_UPLOAD_SCOPE` only for an unfiltered upload. Set it to `locale` with `R2_UPLOAD_LOCALE`, or to `page` with both `R2_UPLOAD_LOCALE` and `R2_UPLOAD_PAGE_PATH`. The workflow leaves the locale and page fields empty when the selected scope does not use them.

Translation checks exclude leading YAML frontmatter from MDX parsing while
preserving body validation and the original offsets needed for markup repairs.
For `.md` pages, braces in prose remain literal Markdown text. Component tags,
attribute expressions, spreads, and JSX comments still use the markup parser,
so translated attributes and broken tags remain checked. `.mdx` pages retain
full MDX expression validation. Syntax rescue, preflight, and artifact packaging
use the same format selection without rewriting the English source.

Docs Code CI restores the production article and OG caches before its full shell
build. Each entry still validates its renderer, dependency and content identity;
a missing or stale cache renders normally. The complete build, smoke and visual
checks run in either case.

## Secrets

- `OPENCLAW_DOCS_SYNC_TOKEN` lives in `openclaw/openclaw` and lets the source repo push into this repo.
- `OPENCLAW_DOCS_I18N_OPENAI_API_KEY` lives in this repo and powers locale translation refreshes.
- `CLOUDFLARE_API_TOKEN` lives in this repo and deploys the `docs.openclaw.ai` router.
- R2 uploads verify `CLOUDFLARE_API_TOKEN`, try temporary R2 credentials, and normally fall back to the token-derived direct S3 credential form. `OPENCLAW_R2_ACCESS_KEY_ID` / `OPENCLAW_R2_SECRET_ACCESS_KEY` are only fallback upload credentials when the Cloudflare token cannot be verified.

## Anchor contract

The source-owned `.openclaw-sync/lib/docs-markdown.mjs` supplies Markdown/MDX-ish
preprocessing, tokens, IDs and links to both this renderer and the source
`docs:check-links:anchors` command. `docs-redirects.mjs` owns redirect resolution.
These files are generated by source sync; never edit their mirror copies.
Missing support files fail the build through their imports.

MarkdownIt Anchor preserves punctuation, percent bytes and duplicate suffixes in heading IDs. Each document gets a fresh parser environment so duplicate suffixes stay local to that document. TOC entries and copy controls use those IDs.

Published link aliases preserve existing section URLs. They are emitted only
when unambiguous. Markdown headings and authored HTML
or component IDs reserve their names first. A conflicting alias is omitted and
reported by the source audit; an alias never moves a published target. Existing
duplicate authored/canonical IDs remain visible as audit failures.

Titled Accordion/Expandable, Step and Tab components and named fields now emit
fragment targets. Explicit IDs take precedence. Generated component targets
allocate the next available numeric suffix after canonical/authored IDs and
heading aliases have been reserved. Components without a title/name or explicit
ID do not receive a synthetic target. A title that produces an empty published
slug also needs an explicit ID. The `{#custom}` heading syntax remains
unsupported; use explicit HTML IDs when authoring a distinct target.

Relative document links resolve from the final published page URL and render as
root-relative HTML page links, including directory index pages. Explicit root-relative
`.md` links still request raw Markdown and cannot carry HTML section fragments.

Fragment navigation checks literal percent-containing IDs first, then one URL
decode, and opens every containing `details` element before scrolling. Heading
aliases live inside their canonical heading; scrolling and TOC selection use that
owner. The same behavior applies to initial loads, same-page links, PJAX and browser history.

When changing the shared parser, land the source and support-sync changes first. Wait for the generated files to reach this mirror before updating the renderer and lockfile. Run `npm test` and `make docs-check` before publication. Enable the source anchor audit once the deployed renderer emits the shared targets. Support-file changes require a full build. Scoped content refreshes must include the synced support files.
