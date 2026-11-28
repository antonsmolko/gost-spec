# Обновление published API recipes

## Context

Scope — [#123](https://github.com/antonsmolko/gost-spec/issues/123).
Проверены main gost-kit 262a496 и registry common 0.5.0 / svelte 0.3.1.
Shell зависит от common ^0.5.0; dispatch/reset/context контракты сохранены.
Старый mapResponse поддерживается. Новые APIs опубликованы в package root.
Базовые fixtures: framework-free FC с намеренно отсутствующим staff, пустой
Svelte SPA и полный users list/create. Их исходное назначение сохраняется.

## Decisions

- Текущая пара заменяет версии в существующих требованиях Explicit dependency
  compatibility и Typed dispatch and reducer payload guidance через MODIFIED
  deltas с полным сохранением остальных сценариев; отдельное version-named
  требование shell не добавляется. Основные specs обновляются при sync/archive.
- Обновить existing recipes и самостоятельный users example, без новой инфраструктуры.
  Проверка сырого ответа и mapping принадлежат data/API operation; reducer
  описывает существующий ApiEffect, callbacks возвращают payload result actions.
- responsePipeline.validate принимает unknown и синхронно возвращает AppError[].
  [] допускает mapping; непустой массив передаётся в effect onError(kind contract)
  без mapping/success. map может быть async; validation-only оставляет DTO.
  response и mapResponse взаимоисключающие; старый mapper-only вариант сохраняется.
  Throws/rejections pipeline дают contract с пустыми errors и defaultError.
- client.onFailure синхронно наблюдает только нормализованные request failures,
  после HTTP mapErrors, один раз; nested errors считаются read-only. Бросок
  observer репортится console и не меняет request result; mapErrors throws
  продолжают reject. Pipeline выполняется позже и observer его ошибок не видит.
  ApiEffect.onError возвращает action, store.onError сообщает execution/reset;
  автоматический session refresh, retry и cancellation не предлагаются.
- appErrors используется в чистом presenter для ошибок имени и формы; exact []
  обозначает form-level, prefix [] — все ошибки, массивные индексы — строки.
  Нет совпадения: undefined/[] по методу, UI явно выбирает fallback ''. Paths
  DTO errors сохраняются; автоматического переименования wire→UI path нет.
- Валидаторы входят в data boundary; сценарии не импортируют друг друга.
  Предыдущие mapResponse tests остаются; новые cases добавляются до примера.
  Пустой shell fixture остаётся пустым; подключение и probe проверяются в копии.
- Dependency installs/checks выполняются во внешних копиях. Листинги обновляются
  из проверенных файлов; не добавлять root test/CI wiring или новый formatter.
  Многострочные ObjectExpression примеров согласовать с новым правилом GOST,
  не превращая это в подключение eslint-config к проектам потребителя.

## Verification

До изменения примеров: текущие tests и новые pipeline/path/observer regressions
на старой реализации (RED). После — реальные npm artifacts, exact versions и
lockfile modular fixture, public exports; type negatives, pure reducer/presenter
unit, API integration и browser checks. В FC baseline staff остаётся отсутствующим:
его feature probe ожидаемо incomplete, API probe должен проходить. Shell probe
проверяет старые dispatch/reset/error/context контракты на новой паре.
Оценка skill старой/новой инструкцией на одном сценарии сохраняет честные
результаты, даже если контроль уже проходит. Root check, strict specs, links,
полный diff и независимое review отделены от consumer runtime evidence.

## Boundaries

Версии plugins/common standards и теги неизменны; новое содержимое — unreleased
working tree до отдельного release preparation/approval. Yup и StoreConfig
follow-ups остаются gost-kit #53/#51; auth — gost-spec #122. Содержание публичное
и синтетическое; локальные/private материалы gost-kit не используются.

## Evidence

Baseline root check: 129/129. Registry-installed common 0.5.0 / svelte 0.3.1 in
three disposable consumers, ordinary package root imports, no gost-kit source
imports. Baseline FC API probe on common 0.5.0: 12/12. Baseline modular source
compiled and passed existing unit tests on the new pair; its first parity run
failed because npm updated the copied package.json while the old listing still
selected common 0.4/shell 0.3. That is not claimed as a green parity run.
Before editing application examples, new behavior tests reproduced lost detailed
validation errors, missing observer wiring and absent presenter field/form data
(ERR_ASSERTION failures). Later new API probe covers pipeline/legacy/validation-only,
request/pipeline/observer exceptions, path matching and negative public types.

Control skill evaluation: frozen old instructions plus installed 0.5 declarations
were sufficient for a separate agent to propose the correct solution. It identified
the old recipe gaps but did not fail the task; this is a passing control, not RED
skill evidence. Runtime fixture regressions above are the observed RED checks.
No private source or consumer implementation entered the examples.

Tasks 1.2/1.3: public FC API probe 24/24; extracted full FC recipe compiles and
its factory-based reducer unit tests pass 13/13. Modular consumer type/Svelte
check passes; unit 32/32, integration/parity 16/16, browser 5/5 including independent
field/form rendering. New formatter uses existing Prettier 3.9.10 plus explicit
multiline object boundaries, no repository formatter dependency/config changes.
Formatting moved one @ts-expect-error off its actual error line; relocated it to
the excess-property diagnostic without removing the negative dispatch case.

Task 2.1: empty shell connection typecheck/build and legacy browser case pass;
then extracted complete context/reset/error/type probe passes all 7 browser cases
on the real registry pair. Expected missing-context diagnostics occur only in its
negative case. Original legacy greeting bytes and committed empty baseline stay
intact; probe artifacts exist only in the disposable directory.

Final external results on Node 26.11.1: FC API 24/24, extracted FC recipe
factory-reducer tests 13/13; modular Svelte/types 0 errors, unit 32/32,
integration+listing parity 18/18, build and browser 5/5. Empty shell baseline
connection passes legacy browser 1/1; complete extracted probe passes 7/7,
including common0.5/svelte0.3.1 context/isolation/factory/reset/dispatch/error/types.
Svelte autofixer reports no issues/suggestions for all changed components and
extracted probe components. On Node 26.0.0: root 129/129, FC API 24/24, modular
typecheck/unit 32/32/integration+parity 18/18. Second-Node browser is not claimed.

Registry tarballs were downloaded and inspected: common 0.5.0 (288 files),
svelte 0.3.1 (8 files), each SHA512 equals the checked lockfile integrity;
public dist exports are present, source/tests/fixtures excluded. An initial
npm pack --offline attempt lacked cached packument metadata and failed; direct
registry tarball retrieval+integrity verification succeeded. No offline-pack
success is inferred from that failed attempt. Standard-package artifacts and
plugin manifests/catalogs/versions/tags remain unchanged.

Root check 129/129 on both supported Node versions; strict OpenSpec 15/15.
Markdown audit: 189 tracked files /322 local links /43 fragments /0 errors;
marked heading tokens, Unicode lowercase, punctuation removal, whitespace→hyphen,
duplicate suffixes and explicit HTML ids. URI/node_modules targets are excluded.
Whitespace checks pass. Complete diff and relevant unchanged contracts, source
architecture f1d6e56 (unchanged in main) and issue scope were inspected separately
from runtime checks. Quick skill validators pass for all three skills using a
disposable PyYAML environment; the system Python initially lacked that dependency.

Skill evaluation: the forward agent independently ran a synthetic public-artifact
check confirming invalid indexed response→failure only, zero mapper/observer calls,
and distinct exact field/form/prefix selections. Both control and forward passed;
updated instructions remove the need to rediscover the added APIs. This is private
input, not a public basis; public scope is #123. It is not native marketplace,
full agent-generated app, browser or model-installation evidence.

## Independent review and response ledger

Separate-agent review inspected the complete result and issue scope, then reran
modular integration/listing parity: 18/18. Both findings below are closed. This
review and the control/forward evaluations are private input, not a public basis;
the actionable public requirement is [issue #123](https://github.com/antonsmolko/gost-spec/issues/123).

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| Private input, not a public basis; [#123 acceptance criteria](https://github.com/antonsmolko/gost-spec/issues/123) | Modular alternatives were prose-only | operation-modes.test.ts, complete source listing | Fixed | Two executable public-effect cases preserve raw DTO for validation-only and domain entities for legacy mapper-only; listing parity includes both |
| Private input, not a public basis; [#123 observer boundary](https://github.com/antonsmolko/gost-spec/issues/123) | Observer test did not establish order or normalized data | integration.test.ts | Fixed | Asserts kind/status, filtered mapped errors and loading state inside callback; disposable mutations dropping errors or deferring callback each fail ERR_ASSERTION |

After these fixes: modular types/Svelte 0 errors, unit 32/32 and integration/parity
18/18 on Node 26.11.1 and 26.0.0. The added dispatch spy accepts both public dispatch
call forms through its contextual rest arguments; a first typecheck caught a
single-argument spy, which was corrected before the successful final runs.
Root 129/129 and strict 15/15 were repeated after the fixes. No open findings.

## GitHub issue edits

Created #123 with the published baseline, boundaries and testable acceptance
criteria; progress is recorded in its comments. No related issue scope was changed.

Implementation was delivered through [PR #124](https://github.com/antonsmolko/gost-spec/pull/124)
as main `ec6a448272cebfc09b078d8858faa93c5b14ac28`; all 5 tasks are complete,
#123 is closed. Plugin release remains separate.

## PR 124 published review response

Sources read in full: [summary review](https://github.com/antonsmolko/gost-spec/pull/124#pullrequestreview-6099556438),
all three inline threads (one page, hasNextPage=false), PR comments (none),
issue #123 body and both progress comments. Previous private-review closures remain
closed; no contrary evidence appeared. Four published findings are fixed below.

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| [Inline 1](https://github.com/antonsmolko/gost-spec/pull/124#discussion_r4728307301) | <a id="pr124-r1"></a>R1: Shell delta leaves the old pair in the existing requirement and adds a version-named requirement | shell delta, design | Fixed | Replace Explicit dependency compatibility through MODIFIED, retain all four existing scenarios, update the pair to common 0.5.0 / svelte 0.3.1 and add the external empty-baseline scenario; no version-named requirement remains |
| [Inline 2](https://github.com/antonsmolko/gost-spec/pull/124#discussion_r4728307306) | <a id="pr124-r2"></a>R2: FC dispatch scenario retains the old published baseline | FC delta | Fixed | Full MODIFIED Typed dispatch and reducer payload guidance changes only common 0.4 to 0.5.0, preserving all three scenarios and dispatch constraints |
| [Inline 3](https://github.com/antonsmolko/gost-spec/pull/124#discussion_r4728307309) | <a id="pr124-r3"></a>R3: List and create teach different all-errors summary idioms | users.presenter.ts, users-example.md | Fixed | Both use appErrors.getMessages with prefix [] and the same join; existing all-path semantics remain equivalent, complete listing matches |
| [Summary finding 4](https://github.com/antonsmolko/gost-spec/pull/124#pullrequestreview-6099556438) | <a id="pr124-r4"></a>R4: Closing FC guidance excludes validation from the demonstrated API operation | functional-core.md | Fixed | Closing guidance locates response validation in the data/API operation and backend error normalization in the client; reducers consume result actions |

Post-fix verification: root 129/129; strict 15/15. External modular consumer:
Svelte/types zero errors, unit 32/32, integration/listing parity 18/18, build and
browser 5/5. Summary helper replacement preserves behavior, so no new runtime
behavior or mirror test was introduced. The previous RED pipeline/path/observer
checks remain intact.

Separately from runtime tests, simulated requirement replacement confirms exactly
one stable requirement name per capability, all old scenarios retained (shell 4→5,
FC 3→3), no stale common 0.4/svelte 0.3.0 label in the effective specs. At that review checkpoint, main specs
remained unchanged until the separately authorized sync/archive. Complete PR diff and relevant
unchanged documents/issue body were checked: release changelogs and readiness S8/S9
retain historical shipped versions; they are not new compatibility promises.
The issue's old pair is its original baseline, so acceptance/dependencies remain
unchanged. No GitHub issue body edits were needed this round.

Independent complete-result re-review passed for this round, including a separate
simulated sync and preservation of prior closures; no further findings. This
agent assessment is private input, not a public basis; the four published review
links above remain the actionable sources.

## Archive and specification sync — 2026-11-28

The owner selected synchronization and archive. Public scope is
[issue #123](https://github.com/antonsmolko/gost-spec/issues/123) and delivered
[PR #124](https://github.com/antonsmolko/gost-spec/pull/124); the owner choice is
private input, not a public basis. CLI confirmed spec-driven, all artifacts done
and 5/5 tasks. No store, archive context, operation guidance or specs rules were
configured; the existing repo-local planning root was used.

Synced all three CLI-selected deltas: FC adds pipeline/observer guidance and
updates typed dispatch compatibility; modular feature adds path-aware validation
and presentation; shell updates Explicit dependency compatibility. Exact changed
requirement blocks match the archived deltas. Totals: FC 10 requirements / 28
scenarios; modular 9 / 19; shell 10 / 20. Existing titles, Purpose sections and
unmentioned requirements remain unchanged; no delta operation headers remain.

The first strict main-spec check rejected a >500-character shell requirement
statement. The move was reversed before continuing. An initial restructuring
shifted the recipe mandate into the new-pair scenario; published PR #125 review
correctly identified this as a narrower obligation. The final 494-character
statement restores every unconditional mandate; see PR125-R1 below. The initial
restructuring passed strict main specs 6/6 and active-change validation before
the final move; that validation did not establish semantic equivalence. A
temporary merge helper's heading regex failed before any writes and was corrected.

The complete change, including .openspec.yaml, moved to
2026-11-28-update-skills-for-kit-v5. Handoff and readiness S12 point to the archive
and record implementation delivery separately from this archive PR. Plugin and
fixture bytes, package versions, catalogs, tags and publication are unchanged.
Archive merge and release require their own owner approval.

### Archive review response

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| Private input, not a public basis; [#123 scope](https://github.com/antonsmolko/gost-spec/issues/123) and original delivered delta | No automatic upgrade became conditional on the published-pair probe | shell delta and main spec | Fixed | The unconditional MUST NOT sentence stays in the requirement statement; the recipe mandate was subsequently restored unconditionally under PR125-R1; both copies match |

Final independent complete-result review passed after that correction; no open
findings. Root check 129/129, strict validation 14/14 (including all six main
specs), Markdown audit 189 files / 322 local links / 43 fragments / zero errors.
The change is absent from the CLI active list. Git detects all seven archive
files as renames. Runtime consumers were not rerun for this documentation-only
archive; their delivered implementation evidence remains above.

## PR 125 published review response

Read the full [summary review](https://github.com/antonsmolko/gost-spec/pull/125#pullrequestreview-6099758098),
all four inline threads (one page, hasNextPage=false), PR comments (none), and
all four issue #123 progress comments. Prior PR #124 closures and the private
review's upgrade-prohibition closure remain valid. The separate recipe-mandate
narrowing is fixed here; it is not declined or deferred.

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| [Inline 1](https://github.com/antonsmolko/gost-spec/pull/125#discussion_r4728498600) | <a id="pr125-r1"></a>R1: Recipe SHALL became conditional and the ledger overstated equivalence | shell delta/main spec, design | Fixed | Compact 494-character statement keeps pair/dependency/peer/engine disclosure, actual artifact checks, failure restrictions and no-auto-upgrade unconditional; both copies match; previous restructuring is described accurately |
| [Inline 2](https://github.com/antonsmolko/gost-spec/pull/125#discussion_r4728498603) | <a id="pr125-r2"></a>R2: Kit package version confused with shell plugin version | handoff, readiness S12, archived proposal/design labels | Fixed | Kit compatibility says common 0.5.0 / svelte 0.3.1; historical released shell plugin 0.3.1 records remain intact |
| [Inline 3](https://github.com/antonsmolko/gost-spec/pull/125#discussion_r4728498606) | <a id="pr125-r3"></a>R3: Pending archive PR unidentified | handoff, readiness S12 | Fixed | Both pending statuses link PR #125 and distinguish it from delivered implementation PR #124 |
| [Inline 4](https://github.com/antonsmolko/gost-spec/pull/125#discussion_r4728498616) | <a id="pr125-r4"></a>R4: Duplicate blank line | design | Fixed | One blank line before Archive review response |

No issue criteria or dependencies changed; no GitHub issue body edits were
needed. Plugin payload, fixtures, package versions and release state are unchanged.

Post-fix checks: root 129/129, strict 14/14, exact delta/main matching for all
three capabilities and unchanged requirement/scenario counts. Markdown audit:
189 files / 322 local links / 43 fragments / zero errors; whitespace clean.
Independent complete-result review confirmed all four fixes, including the final
blank-line correction; no open findings. That agent assessment is private input,
not a public basis; actionable sources are the four published threads above.
