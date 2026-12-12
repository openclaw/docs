# Audit Report Format

Produce both `design-audit.json` and `design-audit.md`.

## JSON

```json
{
  "schemaVersion": 2,
  "carapaceVersion": "v0.6.3",
  "designSystemVersion": "v0.6.3",
  "consumerSha": "<sha>",
  "summary": {
    "errors": 0,
    "warnings": 0,
    "info": 0
  },
  "findings": [
    {
      "id": "token/raw-color",
      "severity": "warning",
      "kind": "mechanical",
      "file": "src/example.css",
      "line": 12,
      "message": "Use the semantic accent token.",
      "remediation": "Replace the raw coral value with var(--oc-accent-primary).",
      "reference": "openclaw-carapace/references/tokens.md"
    }
  ]
}
```

Emit both version fields with the same verified source identifier.
`designSystemVersion` is retained for existing parsers; new consumers should
read `carapaceVersion`.

For a vendored consumer without a verified release version, use `commit:<sha>`
instead of inventing a tag. When files have distinct source pins, use `vendored`
and add a `carapaceSources` array of `{ "file": "<path>", "ref": "<sha>" }`
entries. Record local adaptations in the Markdown evidence and compare each
file against its own source. Record the guidance revision separately when it
differs from the runtime source.

Sort findings by severity, rule ID, file, then line. Keep stable IDs so recurring
automation can compare runs.

## Markdown

Include:

1. audited Carapace source identifier(s), local adaptations, guidance revision, and consumer SHA
2. validation commands and rendered routes
3. count by severity
4. every error
5. at most five warning or informational findings
6. count of additional non-error findings not expanded

Use repository-relative file links. State explicitly when no significant drift
was found.
