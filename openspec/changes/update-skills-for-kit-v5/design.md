# Обновление published API recipes

## Context

Scope — [#123](https://github.com/antonsmolko/gost-spec/issues/123).
Проверены main gost-kit 262a496 и registry common 0.5.0 / svelte 0.3.1.
Shell зависит от common ^0.5.0; dispatch/reset/context контракты сохранены.
Старый mapResponse поддерживается. Новые APIs опубликованы в package root.
Базовые fixtures: framework-free FC с намеренно отсутствующим staff, пустой
Svelte SPA и полный users list/create. Их исходное назначение сохраняется.

## Decisions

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

Baseline root check: 129/129. Registry-installed common 0.5.0 / shell 0.3.1 in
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
including common0.5/shell0.3.1 context/isolation/factory/reset/dispatch/error/types.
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

Implementation is presented in [PR #124](https://github.com/antonsmolko/gost-spec/pull/124);
all 5 tasks are complete. Owner review, merge and release remain pending.
