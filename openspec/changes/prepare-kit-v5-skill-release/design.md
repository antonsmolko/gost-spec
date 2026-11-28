# Kit v5 skill release preparation

Public scope: [#126](https://github.com/antonsmolko/gost-spec/issues/126).
Base main 517989f8d054069a6a13121f2a45a3a4fa7666d1 delivers #123 and archive #125.
The owner authorized preparation; merge and publication remain separate approvals.
This short plan and preparation implementation share one reviewable PR.

## Existing supported distribution

Reuse [OpenAI native plugin packaging](https://developers.openai.com/plugins/build/plugins),
[Claude marketplaces](https://code.claude.com/docs/en/plugins/create-marketplace),
the [maintained upstream catalog](https://github.com/anthropics/claude-plugins-official/blob/main/.claude-plugin/marketplace.json)
and the existing repository release runbook. The concrete requirement is delivery
of reviewed instructions; no custom installer or repository runtime tooling is needed.
Local CLI help confirms native ref selectors; use the installed CLI command contract.

| Plugin | Released | Candidate | Planned tag, unavailable until separately approved publication |
| --- | --- | --- | --- |
| gost-functional-core | 0.3.0 | 0.4.0 | gost-functional-core-v0.4.0 |
| gost-svelte-shell | 0.4.0 | 0.5.0 | gost-svelte-shell-v0.5.0 |
| gost-feature | 0.2.0 | 0.3.0 | gost-feature-v0.3.0 |
| gost-view-presenter | 0.1.1 | 0.1.2 | gost-view-presenter-v0.1.2 |

The three minor bumps introduce the newly checked common 0.5.0 / svelte 0.3.1
baseline and API guidance. Presenter is a patch: field-oriented test organization
clarifies existing output/purity checks, without changing the presenter contract.
All four changed since the current tags, so all four receive their own version.
Versions remain independent of gost-kit and normative npm packages.

## Verification and approval boundaries

Freeze skill/reference/fixture/catalog/package bytes against the base. Reuse the
actual npm/type/unit/browser evidence delivered in #123 and #117; installation
checks do not substitute for consumer runtime tests. Run root, strict, full diff,
links/anchors, tag-preservation audit and independent complete-result review.
README availability text must remain accurate before and after publication.

Push a committed public candidate branch before native checks. In distinct fresh
CODEX_HOME/CLAUDE_CONFIG_DIR profiles and an empty cwd, install/repeat all four,
inspect inventory/discovery/details, selected ref and actual clone SHA. Compare
complete installed file maps to git-show at the candidate, using SHA256 per file
and sorted path maps. Preserve HOME and personal config/plugin fingerprints;
remove inherited session variables only in child processes. No model turn or
consumer project change. Record CLI/network failures; missing/mismatched bytes,
source, versions or discovery leave readiness incomplete. Never replace failed
new delivery with an old cache or loopback proof.

After owner-approved preparation merge, verify actual main/payload and present
that exact SHA plus four absent tag names for explicit release approval. Only
then publish immutable tags and verify each tag independently in both hosts,
with complete file maps and actual ref/HEAD. A failure leaves publication
incomplete; tags are never moved. Close #126 only after final delivery is proved.
