# GOST Logging

Use [gost-logging](skills/gost-logging/SKILL.md) when adding diagnostics or
reviewing what reaches a console. Start with the [field checklist](skills/gost-logging/references/selection.md).
The [TypeScript examples](skills/gost-logging/references/typescript.md) cover
failed login, redirects and store execution failures.

This plugin shares one skill across Codex and Claude Code.
Choose a verified GOST marketplace tag containing this plugin, then install
`gost-logging@gost` and invoke the skill explicitly. Installation alone makes
no application changes. No other plugin or monitoring service is required.

For a fresh registration set GOST_RELEASE_TAG to an existing approved tag
containing gost-logging. Older four-plugin snapshots lack this skill.

```sh
: "${GOST_RELEASE_TAG:?Select an existing approved tag containing gost-logging}"
codex plugin marketplace add https://github.com/antonsmolko/gost-spec.git --ref "$GOST_RELEASE_TAG"
codex plugin add gost-logging@gost
claude plugin marketplace add "https://github.com/antonsmolko/gost-spec.git#$GOST_RELEASE_TAG"
claude plugin install gost-logging@gost
```
