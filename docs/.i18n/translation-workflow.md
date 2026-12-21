# Translation workflow

The site build skips `docs/.i18n`. These notes describe the publisher’s translation jobs.

## Source and scheduling

`openclaw/openclaw/.github/workflows/docs-sync-publish.yml` mirrors English docs, incorporates the ClawHub input and generates navigation. R2 Pages publishes the sync commit independently of translation. The source revision is recorded in `.openclaw-sync/source.json`.

- **Translate Incremental** (`translate-incremental.yml`) runs on source docs pushes to `main` or manual dispatch. The push trigger excludes translated pages and `docs/.i18n`.
- **Translate Full** (`translate-all.yml`) runs weekly or on manual dispatch. It checks the selected locales after a canary. Use `diagnostic_canary_only` for a non-publishing sample. The separate `canary_only` option publishes.
- **Translate Retirements** (`translate-retirements.yml`) handles selected deleted source paths without model calls. Verify that replacement redirects have synced before retiring pages with inbound links.

Incremental pushes wait for `OPENCLAW_DOCS_TRANSLATION_COOLDOWN_SECONDS` (default 3600) before reading the newest source state. If the source keeps changing, `OPENCLAW_DOCS_TRANSLATION_MAX_WAIT_SECONDS` caps the wait and defaults to the cooldown. Manual and scheduled runs start without a delay unless a manual caller sets `cooldown_seconds`.

## Page selection

Each translated page records `x-i18n.source_hash`. Both translation jobs select missing pages and pages whose English source hash changed. Full reconciliation checks all eligible pages, including ones missed by incremental runs. Use `force_retranslate` for explicit recovery of matching pages. Stale locale pages are pruned when their English source disappears.

## Artifact contract

Each locale shard uploads `i18n-<locale-slug>-s<index>of<total>-<source-sha>`. Canary artifacts use the `canary` prefix. The locale workflow retains artifacts for seven days.

The artifact contains these files and directories.

```text
metadata.json
changed-files.txt
deleted-files.txt
payload/docs/<locale>/**
payload/docs/.i18n/<locale>.tm.jsonl
```

`metadata.json` includes the locale, locale slug, source SHA, pending count, changed count, and any failure reason. The finalizer rejects artifacts whose `source_sha` does not match the current `.openclaw-sync/source.json`.

## Finalization and publication

The shared finalizer applies valid shards and pushes one `chore(i18n): refresh translations` commit if anything changed. It reports missing or failed shards and fails an incomplete run after applying the successful work. Untranslated pages remain eligible for the next run.

After committing, the finalizer calls `dispatch_r2_pages.py` because GitHub suppresses push-triggered workflows for commits made with `GITHUB_TOKEN`. R2 Pages schedules live smoke after publication. See [Cloudflare hosting](../../CLOUDFLARE.md) for admission and catch-up behavior.
