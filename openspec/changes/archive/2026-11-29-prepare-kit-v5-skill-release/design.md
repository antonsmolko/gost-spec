# Kit v5 skill release preparation

Public scope: [#126](https://github.com/antonsmolko/gost-spec/issues/126).
Base main 517989f8d054069a6a13121f2a45a3a4fa7666d1 delivers #123 and archive #125.
Preparation was delivered through PR #127 as main 203a68f; the owner separately
approved publication of that exact SHA and four tags. Publication results are
recorded below; final report PR #128 was delivered as main da48dbc and #126 is closed.
This plan and preparation implementation were reviewed together in PR #127;
publication results and the final report are delivered separately in PR #128.

## Existing supported distribution

Reuse [OpenAI native plugin packaging](https://developers.openai.com/plugins/build/plugins),
[Claude marketplaces](https://code.claude.com/docs/en/plugins/create-marketplace),
the [maintained upstream catalog](https://github.com/anthropics/claude-plugins-official/blob/main/.claude-plugin/marketplace.json)
and the existing repository release runbook. The concrete requirement is delivery
of reviewed instructions; no custom installer or repository runtime tooling is needed.
Local CLI help confirms native ref selectors; use the installed CLI command contract.

| Plugin | Previously released | Release version | Approved tag, publication evidence below |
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

## Native candidate evidence

Public source: `ab4ead5708fad292a51d264e66b29a88b365df0c`, branch
`feature/gost-spec-126-kit-v5-release`, pushed before checks. Codex 0.172.0 and
Claude Code 2.1.308 used separate fresh plugin profiles and an empty cwd, with
HOME unchanged. Inherited session variables were removed in child processes;
temporary Git HTTP/1.1 and low-speed settings did not edit global configuration.
Both marketplace clones use the public GitHub URL, the intended branch, and
HEAD exactly equals the candidate source. All native commands exited zero on
first attempt: marketplace registration, installation/repeat of all four,
inventory, and Claude details (Skills (1) each).

Codex commands in its disposable profile:

```sh
codex plugin marketplace add https://github.com/antonsmolko/gost-spec.git --ref feature/gost-spec-126-kit-v5-release --json
for plugin_name in gost-feature gost-functional-core gost-svelte-shell gost-view-presenter; do
  codex plugin add "$plugin_name@gost" --json
  codex plugin add "$plugin_name@gost" --json
done
codex plugin list --json
```

Claude commands in its different disposable profile:

```sh
claude plugin marketplace add 'https://github.com/antonsmolko/gost-spec.git#feature/gost-spec-126-kit-v5-release' --json
for plugin_name in gost-feature gost-functional-core gost-svelte-shell gost-view-presenter; do
  claude plugin install "$plugin_name@gost" --json
  claude plugin install "$plugin_name@gost" --json
done
claude plugin list --json
for plugin_name in gost-feature gost-functional-core gost-svelte-shell gost-view-presenter; do
  claude plugin details "$plugin_name@gost"
done
```

Fresh Codex app-server initialize(experimentalApi), initialized and
skills/list(forceReload=true) returned exactly four enabled unique GOST plugin
skills from this disposable cache, with no errors. The current CLI-generated
protocol schemas confirmed the request fields. Nine ambient personal/system
skill metadata entries were also discoverable: profile isolation is of plugin
state, not a claim that all personal skill discovery disappears. No model or
consumer code ran.

All eight complete installed file maps match git-show at the candidate. Formula:
SHA256 of UTF-8 json.dumps(relative-path-to-file-SHA256 map, sort_keys=True,
separators=(',', ':')). No generated file was ignored inside plugin roots.

| Plugin | Candidate | Files per host | Complete map SHA256 in both hosts |
| --- | --- | --- | --- |
| gost-functional-core | 0.4.0 | 8 | ef9f8c6d92efe7cdaeff3d32ed02c752f48ee3e8e570b9c174f5ef5f7026fc49 |
| gost-svelte-shell | 0.5.0 | 8 | 42baa14018efa69ce528e2690ba67f72323bee8237e242e33135c816feed4419 |
| gost-feature | 0.3.0 | 9 | 8988300e840d53200e33f2be88b6650b42b2cf9efd4d9171e353e631176a1261 |
| gost-view-presenter | 0.1.2 | 8 | 9f3730c7c2a140443cfa22a6767182633378a555296144fcfdf90fa7c6eb8f3b |

Before/after protected personal maps match for all 1419 entries: Codex config
and plugin trees, Claude settings/config and plugin trees. Map-file SHA256:
`0fe9562951b0a63efb3df3375a7e92c3075ea2467256cec22dc4add5f001af8a`.
Native receipts, source/HEAD checks and maps are retained in the disposable root
for independent inspection; no private profile content entered the repository.
This is public branch delivery, not final-tag/update/rollback/model evidence.

## Preparation checks and review ledger

Root check: 129/129 on Node 26.11.1 and 26.0.0; strict OpenSpec 15/15.
An initial root run caught the presenter test's pinned 0.1.1 expectation after
the deliberate 0.1.2 manifest bump. That expectation was updated to 0.1.2 without
weakening the gate; the full reruns passed. No runtime implementation changed.
Skills/references, fixtures, catalogs and normative packages match base main
517989f byte-for-byte. Existing published tags retain their objects; all four
planned tag names were absent at preparation. Incoming archive links and S12 identify
#125's delivered main, separately from the then-pending release preparation.

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| [#126](https://github.com/antonsmolko/gost-spec/issues/126) | Deliver reviewed kit-v5 compatibility and presenter clarifications | Four plugins, release docs/checkpoints | Preparation verified; publication recorded below | Public candidate source, native receipts and complete maps above; independent versions and neutral tag conditions |

### GitHub issue edits

Created #126 with preparation/delivery criteria, independent candidates and
separate merge/publication approval. No other issue body criteria or closure
changed; #123 stays completed. At that preparation checkpoint, tasks 3/4 awaited exact final-main approval,
publication, per-tag checks and report delivery. Tasks 3/4 subsequently completed;
final delivery and archive bookkeeping are recorded below.

## Preparation review and final checkpoint

Independent complete-result review PASS with no actionable findings. This agent
assessment is private input, not a public basis; public scope is #126 and
[preparation PR #127](https://github.com/antonsmolko/gost-spec/pull/127).
The reviewer independently recomputed all eight installed maps, checked native
receipts and actual ref/HEAD, discovery/details, personal fingerprints, remote tag
objects and absence of four planned tags; checked the complete diff, unrelated
contracts and public prerequisites. Skills/references and runtime fixture bytes
still match the delivered implementation. Full Markdown audit: 192 tracked files,
325 local links, 43 fragments, zero errors; whitespace clean. Both root runs pass
129/129, strict 15/15. All 18 existing remote tag ref lines match the before map.

At the prepublication review, tasks 1/2 were complete and 3/4 awaited separate
final-main approval, publication, per-tag verification and report delivery. PR #127 is the
reviewable preparation outcome. Only documentation/checkpoints changed after
native source ab4ead5; plugin trees remain byte-identical to the installed maps.
A GitHub MCP transport error prevented the first draft-creation attempt; gh
confirmed no PR existed and created #127. That network failure did not alter
native results or grant any release approval.

## PR 127 published review response

Read both published review submissions (empty summaries), all two inline threads
and their complete comment pages (hasNextPage=false), PR comments (none), and
issue #126 criteria and progress comment. Prior independent-review conclusions
remain closed; this round adds two documentation clarifications.

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| [Inline 1](https://github.com/antonsmolko/gost-spec/pull/127#discussion_r4728645989) | <a id="pr127-r1"></a>R1: Impact omits the pinned-version test expectation | proposal.md | Fixed | Impact explicitly includes tests/integration/plugin-distribution.test.ts and its manifest-aligned presenter expectation |
| [Inline 2](https://github.com/antonsmolko/gost-spec/pull/127#discussion_r4728646059) | <a id="pr127-r2"></a>R2: Agent review checkpoint lacks private-input qualifier | handoff, readiness S13 | Fixed | Both checkpoints say private input, not a public basis; public scope remains linked issue #126 and evidence remains this ledger |

Only wording changed; plugin payload, native maps, candidate versions, test code,
task counters and release gates remain unchanged. No new independent review is
required for this wording-only round under AGENTS.md rule 6. Full PR diff and
relevant unchanged release documents/issue criteria were checked separately from
runtime tests; no issue body edits or dependency changes were needed.

Post-fix verification: root 129/129, strict OpenSpec 15/15, Markdown audit
192 files / 325 local links / 43 fragments / zero errors; whitespace clean.
All plugin trees still match native-tested source ab4ead5 byte-for-byte.

## Published kit v5 release

Preparation [PR #127](https://github.com/antonsmolko/gost-spec/pull/127) merged as
`203a68f3ebe0e1cabc10626addf16503a0c70310`, byte-identical to reviewed head
96d5e5a and with plugin payload identical to native-tested ab4ead5. Post-merge
root 129/129, strict 15/15 and links 192/325/43/0 passed. The owner separately
approved publishing that exact main and the four named versions (private input,
not a public basis; public actionable scope is [#126](https://github.com/antonsmolko/gost-spec/issues/126)).

All four names were absent immediately before publication. Four annotated tags
were created locally and pushed atomically, without force. Remote tag objects
and their peeled commits were checked; every new tag selects the approved main.
All 18 old remote ref lines remain unchanged; eight new object/peeled ref lines
were added. No normative npm release or GitHub Release objects were created.

| Published tag | Remote annotated object | Peeled commit |
| --- | --- | --- |
| gost-feature-v0.3.0 | 0e010f3dec217840b164e075516aa142c64ffc6e | 203a68f3ebe0e1cabc10626addf16503a0c70310 |
| gost-functional-core-v0.4.0 | 610a5516c868c345c84d82cbd87801c3cb8f894f | 203a68f3ebe0e1cabc10626addf16503a0c70310 |
| gost-svelte-shell-v0.5.0 | 13d65c9cd35bd12f53bce573d5f72ccb2d826f89 | 203a68f3ebe0e1cabc10626addf16503a0c70310 |
| gost-view-presenter-v0.1.2 | be3ded33a1c348acc64ed5ff93c3b1934f700b74 | 203a68f3ebe0e1cabc10626addf16503a0c70310 |

### Final native tag verification

Each tag used its own fresh CODEX_HOME and CLAUDE_CONFIG_DIR and empty cwd:
eight profiles in total. Codex 0.172.0 / Claude Code 2.1.308 installed and repeated
all four plugins in every profile. Every actual native command exited zero on
first attempt. Actual marketplace configuration ref equals the selected tag;
clone origin is the public GitHub URL, tag peel and clone HEAD equal the approved
main. Enabled inventories show exactly the four expected versions. Claude details
show one skill per plugin; fresh Codex app-server discovery reports four unique
enabled GOST plugin skills with no errors.

Commands are the preparation sequence above with each branch/ref argument
replaced by one of the four published tags, in a distinct profile for that tag.
No profile was reused across tag selections; all eight install/repeat/inventory
sets and four Codex discovery responses were inspected. This is final-tag
native delivery, not model invocation, consumer runtime, update/rollback or
personal-profile installation evidence.

| Tag selected in both hosts | Codex | Claude | Complete maps / files |
| --- | --- | --- | --- |
| gost-feature-v0.3.0 | Passed | Passed | 8 / 66 |
| gost-functional-core-v0.4.0 | Passed | Passed | 8 / 66 |
| gost-svelte-shell-v0.5.0 | Passed | Passed | 8 / 66 |
| gost-view-presenter-v0.1.2 | Passed | Passed | 8 / 66 |

All 32 complete maps / 264 files match git-show at the approved release commit.
The map formula is the same sorted path/file-SHA256 encoding used above; hashes
match the preparation payload despite the later documentation-only commits.

| Plugin | Version | Files per installed copy | Map SHA256 in all eight profiles |
| --- | --- | --- | --- |
| gost-functional-core | 0.4.0 | 8 | ef9f8c6d92efe7cdaeff3d32ed02c752f48ee3e8e570b9c174f5ef5f7026fc49 |
| gost-svelte-shell | 0.5.0 | 8 | 42baa14018efa69ce528e2690ba67f72323bee8237e242e33135c816feed4419 |
| gost-feature | 0.3.0 | 9 | 8988300e840d53200e33f2be88b6650b42b2cf9efd4d9171e353e631176a1261 |
| gost-view-presenter | 0.1.2 | 8 | 9f3730c7c2a140443cfa22a6767182633378a555296144fcfdf90fa7c6eb8f3b |

Personal protected before/after maps match for 1419 entries in the final-check
window. SHA256 of both map files:
`1eabdbe4feb1ca3a2dee6971a5bb0f918f2a0806e4119e1df4def2d0ee71de63`.
HOME and personal configs/plugins stayed intact; profile state is isolated,
while ambient system/personal skill metadata may still be discoverable.

The first disposable discovery assertion selected system skills as well as GOST
plugins because the tag-named directory itself contained `gost-`. Native discovery
had succeeded with the four correct enabled plugin IDs and zero errors. The
helper selector was corrected to require pluginId ending @gost and the profile's
GOST plugin cache path; all four checks then passed. First-attempt assertion logs
are retained. No plugin config was rewritten, no native failure was concealed,
and no production behavior or release tag changed for that helper correction.

### Report checkpoint

At report preparation, task 3 was complete and task 4 awaited report delivery
and canonical-pointer checks; #126 was still open. PR #128 delivery subsequently
completed task 4 and closed the issue; see the archive checkpoint below. Root README, release
commands, handoff and readiness describe the verified current release; historical
#112 remains explicitly available. Frozen tag snapshots keep their
preparation-time checkpoint text; published tags and this verified report establish actual
availability without rewriting immutable snapshots. Plugin trees, manifests,
catalogs, versions, fixtures, normative packages and all release tags are unchanged
by this report branch. Existing native/runtime evidence remains scoped as above.

### Final report verification and review

[Report PR #128](https://github.com/antonsmolko/gost-spec/pull/128) presents this
publication checkpoint. Its approved merge and canonical delivery checks
subsequently completed task 4 and issue closure. The independent complete-result review
passed with no actionable findings (private input, not a public basis; public
scope is #126/PR #128). It independently checked all eight actual profiles,
32 maps/264 files, selected config refs, clone origins/HEAD/tag peels, inventories,
discovery/details, personal fingerprints, live tag objects, complete final diff,
unchanged contracts and links. Prior review closures remain intact.

Report checks: root 129/129 on Node 26.11.1 and 26.0.0, strict 15/15, full tracked
Markdown audit 192 files / 329 local links / 48 fragments / zero errors and clean
whitespace. Tags were re-read after native checks: all 26 current remote ref lines
match the verified post-push map. Protected plugin/fixture/package/catalog bytes
match approved 203a68f. No additional publication or runtime verification is
inferred from this report's documentation tests.

## PR 128 published review response

Read both published review submissions (empty summaries), all two inline threads
with complete comment pages (hasNextPage=false), all three PR-level findings,
and the issue #126 criteria and progress comments. Prior finding closures and
native verification remain intact; all five wording findings are fixed here.

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| [Inline 1](https://github.com/antonsmolko/gost-spec/pull/128#discussion_r4728797601) | <a id="pr128-r1"></a>R1: Scope header implies one PR for preparation and reporting | design | Fixed | Header identifies preparation PR #127 and separate final report PR #128 |
| [Inline 2](https://github.com/antonsmolko/gost-spec/pull/128#discussion_r4728798134) | <a id="pr128-r2"></a>R2: Hyphenated word split across lines | design | Fixed | preparation-time is on one line |
| [PR comment 1](https://github.com/antonsmolko/gost-spec/pull/128#issuecomment-7245741583) | <a id="pr128-r3"></a>R3: Maintainer summary omits current kit v5 verification | release guide | Fixed | Closing summary includes kit v5 final-tag checks in both hosts and links the published evidence |
| [PR comment 2](https://github.com/antonsmolko/gost-spec/pull/128#issuecomment-7245741765) | <a id="pr128-r4"></a>R4: Concatenated words and counts in PR description | PR description | Fixed | Restore word/count separators, full pass totals and Tasks 1–3 / task 4 spacing; update the audit totals to the current tree |
| [PR comment 3](https://github.com/antonsmolko/gost-spec/pull/128#issuecomment-7245741957) | <a id="pr128-r5"></a>R5: What Changes omits post-publication reporting | proposal | Fixed | Summary explicitly includes final evidence, root README/current installation commands and delivery checkpoints |

Wording/link-only round: no changed contracts, native results, tags, payload or
task counters. AGENTS.md rule 6 permits skipping another independent review for
these corrections. Complete final diff and relevant unchanged documents/issue
criteria were checked separately from tests; no issue criteria, dependencies or
body edits were needed. At that review checkpoint, report merge and final task-4
delivery were still pending; both subsequently completed.

Post-fix checks: root 129/129, strict OpenSpec 15/15; tracked Markdown audit
192 files / 330 local links / 49 fragments / zero errors, whitespace clean.
Plugin/fixture/package/catalog bytes match approved 203a68f; no native rerun
was needed for these wording-only corrections.

## Archive checkpoint — 2026-11-29

The owner's archive request is private input, not a public basis. Public scope is
[closed #126](https://github.com/antonsmolko/gost-spec/issues/126) and
[delivered report PR #128](https://github.com/antonsmolko/gost-spec/pull/128).
Live GitHub API confirms #128 merged as
`da48dbce119455f738fb253f526db5438aa810a6` and #126 closed as completed.
The final report tree matched reviewed head 53a2e4a, root 129/129, strict 15/15
and the then-current links 192/330/49/0 passed. The delivered canonical file and
published/review anchors were checked; PR #127/#128 pointers were updated and
closure recorded in [the delivery checkpoint](https://github.com/antonsmolko/gost-spec/issues/126#issuecomment-7245862623).

Task 4's stale checkbox is now marked complete from that verified delivery;
a fresh CLI list confirms 4/4. All artifacts are done or skipped; schema is
spec-driven. The specs artifact is explicitly skipped with no existing outputs,
so no main-spec synchronization is required. No archive context or operation
guidance was configured. The repo-local CLI planning root was used.

All four artifacts, including unchanged .openspec.yaml, moved into
2026-11-29-prepare-kit-v5-skill-release. Relative incoming links now point here;
review ledgers, tag objects, map digests and immutable historical source URLs are
retained. Archive delivery through its PR still awaits owner review/merge.
Plugin/fixture/package/catalog/main-spec trees and published tags are unchanged;
no native profile operation, runtime migration or new publication occurs.

### Archive verification and review

[Archive PR #129](https://github.com/antonsmolko/gost-spec/pull/129) presents the
completed archive, pending owner review/merge. Independent complete-result
agent review passed with no findings (private input, not a public basis;
public scope is #126/PR #129). It checked the full diff, artifact transfer,
CLI evidence, live delivery/closure, incoming links, retained ledgers and
protected content; prior review closures remain intact.

Root 129/129, strict 14/14 and full Markdown audit 192 files / 330 local links /
49 fragments / zero errors pass. Active-list removal, four-artifact set and Git
rename detection are confirmed. Whitespace is clean. No runtime/native rerun
was needed for this archive; existing published delivery evidence is retained.

## PR 129 published review response

Read the full [PR-level review](https://github.com/antonsmolko/gost-spec/pull/129#issuecomment-7246245807).
Review submissions and inline threads are empty, with no additional pages.
The reviewer confirms all five PR #128 closures and archive-integrity/link
checks; those dispositions remain unchanged. One wording finding is fixed.

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| [PR comment](https://github.com/antonsmolko/gost-spec/pull/129#issuecomment-7246245807) | <a id="pr129-r1"></a>R1: S12 release note still reads as deferred | readiness S12 | Fixed | The dependency column points to completed release #126 / S13; published versions and the closed issue agree with S13 |

Handoff/S13 identify PR #129 as awaiting owner re-review. Only wording changed;
artifact completion, release evidence, payload, main specs and tags are intact.
No issue criteria/dependency/body edits were needed. This wording-only round
uses AGENTS.md rule 6's independent-review exception. The complete final diff
and relevant unchanged release guidance/issue criteria were checked separately
from runtime tests.

Post-fix checks: root 129/129, strict OpenSpec 14/14; tracked Markdown audit
192 files / 330 local links / 49 fragments / zero errors, whitespace clean.
Protected content and main specs still match delivered base da48dbc.
