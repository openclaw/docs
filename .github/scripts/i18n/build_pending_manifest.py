#!/usr/bin/env python3
"""Build the pending docs manifest for one locale shard.

Definition:
  This script mirrors the pending-doc selection logic from
  translate-locale-reusable.yml. It discovers source docs, excludes generated
  and locale docs, compares source hashes and retired model metadata, and writes
  the shard-specific pending file consumed by docs-i18n. Explicit recovery can
  force retranslation of matching pages.

Parameters:
  --docs-root: Docs directory. Default: docs.
  --openclaw-sync-dir: State/output directory. Default: .openclaw-sync.

Environment:
  LOCALE, LOCALE_SLUG, SHARD_INDEX, SHARD_TOTAL, optional FORCE_RETRANSLATE,
  PENDING_LIMIT, CANARY_SOURCE_PATH, CANARY_PUBLISH_REQUIRED, and GITHUB_OUTPUT.

Outputs:
  Writes docs-i18n-<locale_slug>-s<index>of<total>.txt under --openclaw-sync-dir.
  GITHUB_OUTPUT receives all_count, total_pending_count, and pending_count.

Examples:
  LOCALE=fr LOCALE_SLUG=fr SHARD_INDEX=0 SHARD_TOTAL=1 python .github/scripts/i18n/build_pending_manifest.py
  LOCALE=zh-CN LOCALE_SLUG=zh-cn FORCE_RETRANSLATE=true SHARD_INDEX=1 SHARD_TOTAL=4 python .github/scripts/i18n/build_pending_manifest.py
"""

from __future__ import annotations

import argparse
from cli_args import parse_cli_args
import hashlib
import os
import re
from dataclasses import dataclass
from pathlib import Path

from translation_plan import is_locale_dir


SOURCE_HASH_RE = re.compile(r"^x-i18n:\n(?:[ \t]+.*\n)*?[ \t]+source_hash: ([0-9a-f]{64})$", re.M)
MODEL_METADATA_RE = re.compile(r"^x-i18n:\n(?:[ \t]+.*\n)*?[ \t]+(?:model|provider):", re.M)
LOCALE_ENTRY_SOURCES = ("index.md", "start/getting-started.md")


@dataclass(frozen=True)
class PendingResult:
    all_count: int
    total_pending_count: int
    pending_count: int
    pending_path: Path
    shard_files: list[Path]
    canary_bootstrap: bool = False


def translation_matches_source(path: Path, source_hash: str) -> bool:
    if not path.exists():
        return False
    text = path.read_text(encoding="utf-8", errors="ignore")
    frontmatter, separator, _ = text[4:].partition("\n---")
    if not text.startswith("---\n") or not separator:
        return False
    # Same-source pages still need regeneration to remove retired routing metadata.
    match = SOURCE_HASH_RE.search(frontmatter)
    return bool(match and match.group(1) == source_hash and not MODEL_METADATA_RE.search(frontmatter))


def validate_shard(index_value: str, total_value: str) -> tuple[int, int]:
    try:
        shard_index = int(index_value)
        shard_total = int(total_value)
    except ValueError as exc:
        raise SystemExit(f"invalid shard inputs: {exc}") from exc
    if shard_total < 1:
        raise SystemExit(f"invalid shard_total: {shard_total}")
    if shard_index < 0 or shard_index >= shard_total:
        raise SystemExit(f"invalid shard_index {shard_index} for shard_total {shard_total}")
    return shard_index, shard_total


def validate_pending_limit(value: str) -> int:
    try:
        limit = int(value or "0")
    except ValueError as exc:
        raise SystemExit(f"invalid PENDING_LIMIT: {value}") from exc
    if limit < 0:
        raise SystemExit(f"invalid PENDING_LIMIT: {limit}")
    return limit


def parse_canary_source_paths(value: str) -> list[str]:
    paths = [item.strip() for line in value.splitlines() for item in line.split(",") if item.strip()]
    if not paths:
        raise SystemExit("configured canary sources must not be empty")
    if len(paths) != len(set(paths)):
        raise SystemExit("configured canary sources must be unique")
    return paths


def build_pending_manifest(
    docs_root: Path,
    openclaw_sync_dir: Path,
    locale: str,
    locale_slug: str,
    shard_index: int,
    shard_total: int,
    pending_limit: int = 0,
    canary_source_path: str = "",
    force_retranslate: bool = False,
    canary_publish_required: bool = False,
) -> PendingResult:
    locale_dirs = {path.name for path in docs_root.iterdir() if is_locale_dir(path)}
    pending_path = openclaw_sync_dir / f"docs-i18n-{locale_slug}-s{shard_index}of{shard_total}.txt"

    all_files: list[Path] = []
    pending_files: list[Path] = []
    for path in docs_root.rglob("*"):
        # Alias files such as CLAUDE.md -> AGENTS.md resolve to the same source
        # path. Translating both assigns one output to multiple shards, wasting
        # model calls and making the final artifact overwrite nondeterministic.
        if path.is_symlink() or not path.is_file() or path.suffix.lower() not in {".md", ".mdx"}:
            continue
        rel = path.relative_to(docs_root)
        parts = rel.parts
        if parts and parts[0] in locale_dirs:
            continue
        rel_posix = rel.as_posix()
        if rel_posix.startswith(".i18n/") or rel_posix.startswith(".generated/"):
            continue
        all_files.append(path.resolve())
        locale_path = docs_root / locale / rel
        source_hash = hashlib.sha256(path.read_bytes()).hexdigest()
        if force_retranslate or not translation_matches_source(locale_path, source_hash):
            pending_files.append(path.resolve())

    pending_files = sorted(pending_files)
    shard_files = [file for index, file in enumerate(pending_files) if index % shard_total == shard_index]
    canary_bootstrap = False
    if pending_limit:
        if canary_source_path:
            canary_sources: list[Path] = []
            source_paths = parse_canary_source_paths(canary_source_path)
            if canary_publish_required:
                # Publishing a locale's first page activates it in the renderer.
                # Include missing entry pages so its homepage and smoke sample work.
                for entry in LOCALE_ENTRY_SOURCES:
                    if not (docs_root / locale / entry).is_file():
                        canary_bootstrap = True
                        if entry not in source_paths:
                            source_paths.append(entry)
            for source_path in source_paths:
                canary_source = (docs_root / source_path).resolve()
                try:
                    canary_source.relative_to(docs_root.resolve())
                except ValueError as exc:
                    raise SystemExit(f"configured canary source must stay under docs: {source_path}") from exc
                if canary_source not in shard_files:
                    raise SystemExit(f"configured canary source is not pending in this shard: {source_path}")
                if canary_source in canary_sources:
                    raise SystemExit("configured canary sources must resolve to unique paths")
                canary_sources.append(canary_source)
            # Explicit diagnostics and first-locale publication may sample a
            # bounded page set; every path still passes the normal hash gates.
            shard_files = canary_sources
        else:
            # Routine canaries probe pending pages without publishing. Choose the
            # smallest deterministic sample to cap token and review cost.
            shard_files = sorted(shard_files, key=lambda file: (file.stat().st_size, file.as_posix()))[:pending_limit]

    pending_path.parent.mkdir(parents=True, exist_ok=True)
    pending_path.write_text("\n".join(str(file) for file in shard_files) + ("\n" if shard_files else ""), encoding="utf-8")
    print(
        f"all_docs={len(all_files)} total_pending_docs={len(pending_files)} "
        f"shard={shard_index}/{shard_total} shard_pending_docs={len(shard_files)}"
    )
    return PendingResult(
        all_count=len(all_files),
        total_pending_count=len(pending_files),
        pending_count=len(shard_files),
        pending_path=pending_path,
        shard_files=shard_files,
        canary_bootstrap=canary_bootstrap,
    )


def append_output(result: PendingResult) -> None:
    output = os.environ.get("GITHUB_OUTPUT")
    if not output:
        return
    with Path(output).open("a", encoding="utf-8") as fh:
        fh.write(f"all_count={result.all_count}\n")
        fh.write(f"total_pending_count={result.total_pending_count}\n")
        fh.write(f"pending_count={result.pending_count}\n")
        fh.write(f"canary_bootstrap={str(result.canary_bootstrap).lower()}\n")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Build the pending docs manifest for one locale shard.",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""Outputs:
  Writes .openclaw-sync/docs-i18n-<locale_slug>-s<index>of<total>.txt and GitHub output counts.

Examples:
  LOCALE=fr LOCALE_SLUG=fr SHARD_INDEX=0 SHARD_TOTAL=1 python .github/scripts/i18n/build_pending_manifest.py
  LOCALE=zh-CN LOCALE_SLUG=zh-cn FORCE_RETRANSLATE=true SHARD_INDEX=0 SHARD_TOTAL=1 PENDING_LIMIT=1 CANARY_SOURCE_PATH=channels/line.md python .github/scripts/i18n/build_pending_manifest.py
""",
    )
    parser.add_argument("--docs-root", default="docs", type=Path)
    parser.add_argument("--openclaw-sync-dir", default=".openclaw-sync", type=Path)
    return parse_cli_args(parser)


def main() -> None:
    args = parse_args()
    shard_index, shard_total = validate_shard(os.environ["SHARD_INDEX"], os.environ["SHARD_TOTAL"])
    pending_limit = validate_pending_limit(os.environ.get("PENDING_LIMIT", "0"))
    result = build_pending_manifest(
        docs_root=args.docs_root,
        openclaw_sync_dir=args.openclaw_sync_dir,
        locale=os.environ["LOCALE"],
        locale_slug=os.environ["LOCALE_SLUG"],
        shard_index=shard_index,
        shard_total=shard_total,
        pending_limit=pending_limit,
        canary_source_path=os.environ.get("CANARY_SOURCE_PATH", ""),
        force_retranslate=os.environ.get("FORCE_RETRANSLATE", "false") == "true",
        canary_publish_required=os.environ.get("CANARY_PUBLISH_REQUIRED", "false") == "true",
    )
    append_output(result)


if __name__ == "__main__":
    main()
