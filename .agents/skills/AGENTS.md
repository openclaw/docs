# Shared Maintainer Skills

Install the shared [Crabbox maintainer skill](https://github.com/openclaw/agent-skills/tree/main/skills/crabbox)
before running Crabbox proof. Use a current checkout of the
[shared catalog](https://github.com/openclaw/agent-skills).
If `scripts/install-skills.cjs` is missing, update the checkout or clone a new one.
From that checkout, run this command with Node.js.

```sh
node scripts/install-skills.cjs crabbox
```

On Windows, add `--mode copy` if symlinks are unavailable.
Existing skill destinations are skipped; review them before explicit replacement.

Read the complete installed `~/.agents/skills/crabbox/SKILL.md` and its required
references before use. Honor an alternate installation location configured by
the operator. If the skill is missing, report that prerequisite.

Repository test, platform, live-access, and approval rules still apply. Installing
a skill grants no credentials or authority to run remote or live operations.
Keep shared workflow changes in the catalog, rather than copying them here.

Installation guidance follows [agent-skills#416](https://github.com/openclaw/agent-skills/pull/416).
