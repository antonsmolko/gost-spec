# Передача контекста разработки gost-spec

Change `rename-svelte-shell-plugin`, #64, завершён и архивирован: 9/9.
Имя plugin и skill — `gost-svelte-shell`; fc/shell поведение сохраняется.

Упаковка skill в общий native plugin для Codex и Claude, #55, завершена и архивирована;
см. дополнение в конце. Исходный skill #54 завершён и архивирован; его основной
контракт подключения сохранён.
Датированные снимки и review common-стандарта сохранены как история.

Обновлено 2026-10-22 при добавлении proposed TS-COMMON-001 поверх origin/main после merge PR #50 с TS-FUNCTIONS-001. Техническая платформа завершена, presenter #42 добавлен как proposed. GitHub repository и origin используют gost-spec, отдельный gost-kit содержит начальную структуру. При возобновлении сверить снимок с GitHub и текущей веткой.

## Откуда продолжать

[Выпуск #134](https://github.com/antonsmolko/gost-spec/issues/134) объединяет
#130–#133 и [logging #143](https://github.com/antonsmolko/gost-spec/issues/143).
[PR #146](https://github.com/antonsmolko/gost-spec/pull/146) в main `86b1133`.
Опубликованы [пять тегов](../../openspec/changes/prepare-kit-v8-skill-release/design.md#published-release).
Для asc-admin выбрать gost-feature-v0.4.0 в обоих харнесах по
[инструкции обновления](../plugin-releases.md#change-an-existing-registration).
Итоговый отчёт требует отдельного review и merge.
[Logging](../../openspec/changes/add-logging-skill/proposal.md) доставлен
в main `38736e8` через #144/#145. CORE-SECURITY-002 остаётся proposed.

Актуальная очередь и статусы — [таблица со статусами](2026-11-07-asc-admin-readiness.md).
[#130](https://github.com/antonsmolko/gost-spec/issues/130) завершена:
план [PR #135](https://github.com/antonsmolko/gost-spec/pull/135) доставлен main `4969cbe`,
реализация 6/6 доставлена [PR #136](https://github.com/antonsmolko/gost-spec/pull/136)
в main `21ba89a`; issue закрыта. Recipes/fixtures используют common 0.8.0 /
svelte 0.3.4; skills опубликованы в #134, sync/archive отдельно.
Завершена [#131](https://github.com/antonsmolko/gost-spec/issues/131):
[короткий план общих application effects](../../openspec/changes/use-shared-application-effects/proposal.md),
план [PR #137](https://github.com/antonsmolko/gost-spec/pull/137) доставлен main `a949007`.
Реализация 4/4 общих AppEffect/navigation/reporter — [PR #138](https://github.com/antonsmolko/gost-spec/pull/138),
доставлена в main `f2969706740c8d8e967e89ffe1964032f65b351f`, issue закрыта.
npm consumers, browser checks и независимые skill evaluations пройдены;
[evidence #131](../../openspec/changes/use-shared-application-effects/design.md#implementation-evidence).
Завершена [#132](https://github.com/antonsmolko/gost-spec/issues/132):
[план opt-in store boundaries](../../openspec/changes/document-store-import-boundaries/proposal.md),
[PR #139](https://github.com/antonsmolko/gost-spec/pull/139) доставлен main `47eb99e`;
реализация 4/4, [evidence и review](../../openspec/changes/document-store-import-boundaries/design.md#implementation-review),
[implementation PR #140](https://github.com/antonsmolko/gost-spec/pull/140)
доставлен main `30af496cb3276a9a7e6de1182b1cf5df1c591c9d`, issue закрыта.
Рецепт сохраняет матрицу проекта, использует config/config-svelte
0.6.0 и boundaries 7.0.0; runtime baseline не меняется.
Связанная работа — [#133](https://github.com/antonsmolko/gost-spec/issues/133):
[план оформления examples](../../openspec/changes/align-skill-example-spacing/proposal.md),
[PR #141](https://github.com/antonsmolko/gost-spec/pull/141) доставлен main `741bea1`;
реализация 3/3 в [PR #142](https://github.com/antonsmolko/gost-spec/pull/142), доставлена в main `5cb6dd1`. Примеры четырёх skills проверены по опубликованному spacing;
ESLint не внедряется во весь репозиторий. Sync/archive #130/#131/#132,
затем завершённого #133 остаются отдельными действиями. Выпуск #134 опубликован.
Тесты presenter по полям результата — [#117](https://github.com/antonsmolko/gost-spec/issues/117),
доставлены [PR #118](https://github.com/antonsmolko/gost-spec/pull/118) в main `15c783a`; issue закрыта.
Доставленная совместимость — [#123](https://github.com/antonsmolko/gost-spec/issues/123):
[совместимость skills с common 0.5.0 / svelte 0.3.1](../../openspec/changes/archive/2026-11-28-update-skills-for-kit-v5/design.md);
реализация 5/5 доставлена [PR #124](https://github.com/antonsmolko/gost-spec/pull/124), main `ec6a448`; #123 закрыта.
Три основные спецификации синхронизированы, change перенесён в архив через
[PR #125](https://github.com/antonsmolko/gost-spec/pull/125), main `517989f`; delivery проверена.
Выпуск [#126](https://github.com/antonsmolko/gost-spec/issues/126) опубликован:
FC 0.4.0 / shell 0.5.0 / feature 0.3.0 / presenter 0.1.2 на
`203a68f3ebe0e1cabc10626addf16503a0c70310`, подготовка доставлена [PR #127](https://github.com/antonsmolko/gost-spec/pull/127).
Отдельное разрешение публикации — private input, not a public basis; публичный
scope #126, [финальный evidence](../../openspec/changes/archive/2026-11-29-prepare-kit-v5-skill-release/design.md#published-kit-v5-release).
Все четыре тега проверены в обоих харнесах; 4/4 задач. Итоговый
[отчёт PR #128](https://github.com/antonsmolko/gost-spec/pull/128) доставлен в main
`da48dbce119455f738fb253f526db5438aa810a6`, canonical pointers проверены; #126 закрыта.
Archive/sync доставлен через [PR #129](https://github.com/antonsmolko/gost-spec/pull/129),
main `373e606e1aa91d79178e2fcba7c8f01a843d4ec9`; merge 28.11.2026 (UTC),
состояние проверено в GitHub 06.12.2026.
[Установка/обновление в asc-admin](../plugin-releases.md) уже доступны; runtime
приложения автоматически не обновляется.
Завершённая работа — [#62](https://github.com/antonsmolko/gost-spec/issues/62):
[план и ledger рефакторинга scripts и tests/helpers (архив)](../../openspec/changes/archive/2026-11-22-refactor-repository-scripts/design.md),
план доставлен [PR #119](https://github.com/antonsmolko/gost-spec/pull/119) в main `771c739`.
Перенос тестов #63 остаётся отдельным шагом. Реализация #62: 5/5,
[PR #120](https://github.com/antonsmolko/gost-spec/pull/120) доставлен в main `e400dbc`;
дерево проверено, #62 закрыта. Оба Node проходят 129/129. Change перенесён
в архив через [PR #121](https://github.com/antonsmolko/gost-spec/pull/121), main `55a1a20`;
доставленный archive SHA/якоря проверены, canonical pointers #62/PR обновлены.
Совместимость #96 доставлена и закрыта; [архив/evidence](../../openspec/changes/archive/2026-11-09-update-skills-for-published-kit-v3/design.md).
Реализация #88 доставлена [PR #104](https://github.com/antonsmolko/gost-spec/pull/104) в main `f45ef7a`, issue закрыта; 7/7 задач и все review findings завершены.
Archive/sync #88 доставлен [PR #105](https://github.com/antonsmolko/gost-spec/pull/105) в main `2ebe704`: [архив](../../openspec/changes/archive/2026-11-15-add-modular-feature-skill/proposal.md), [основная спецификация](../../openspec/specs/modular-feature-development/spec.md), 8 требований / 16 сценариев. Post-merge canonical-link follow-up завершён: ссылки #88/PR #105 закреплены на проверенном SHA доставки, файл/фрагменты проверены.
Выпуск [#106](../../openspec/changes/archive/2026-11-16-prepare-feature-plugin-release/proposal.md) опубликован с отдельного разрешения владельца (private input, not a public basis; публичный scope — [#106](https://github.com/antonsmolko/gost-spec/issues/106), [evidence](../../openspec/changes/archive/2026-11-16-prepare-feature-plugin-release/design.md#published-feature-release)): feature 0.1.0, FC 0.2.1 / shell 0.3.1 / presenter 0.1.1. Prerequisite [PR #107](https://github.com/antonsmolko/gost-spec/pull/107) доставлен как `7ee001d`, #102 закрыта; [PR #108](https://github.com/antonsmolko/gost-spec/pull/108) доставлен как `f1c6f936b408f61f063089eded234ad23bf6e076`. Все четыре неизменяемых тега указывают на этот проверенный main; [итоговая проверка](../../openspec/changes/archive/2026-11-16-prepare-feature-plugin-release/design.md#published-feature-release), [установка](../plugin-releases.md). Финальный [отчёт PR #110](https://github.com/antonsmolko/gost-spec/pull/110) доставлен в main `3b200af`; дерево и post-merge проверки подтверждены, canonical links обновлены, #106 закрыта. Доставленная совместимость — [#109](https://github.com/antonsmolko/gost-spec/issues/109): совместимость skills с новым dispatch в npm common@0.4.0 / svelte@0.3.0, реализованным в gost-kit #44. Опубликованный snapshot #106 сохраняет прежнюю связку common@0.3.0 / svelte@0.2.0; обновлённые skills #109 опубликованы отдельно в #112.
Выпуск #97 завершён через PR #101/main `2923ff0`; [отчёт проверенных тегов](../../openspec/changes/prepare-gost-skills-release/design.md#published-release-verification).
Датированные записи ниже сохраняют историю предыдущих этапов.

Archive/spec sync #55 доставлен в main через
[PR #65](https://github.com/antonsmolko/gost-spec/pull/65), commit `c7c879c`.
Повторно архивировать или искать незакоммиченный локальный перенос не требуется.
Переименование [#64](https://github.com/antonsmolko/gost-spec/issues/64)
доставлено в main через [PR #67](https://github.com/antonsmolko/gost-spec/pull/67),
а pin history восстановлена штатным merge
[PR #68](https://github.com/antonsmolko/gost-spec/pull/68), commit `f7e38b1`.
`f567ab5` сохранён в истории main; при исторической проверке main-only checkout
после PR #68 полный check прошёл 72/72. Это результат того этапа, не текущий размер suite.
Повторно восстанавливать историю или считать pin утраченным не требуется.
Rename change #64 архивирован с sync основной distribution spec: на том этапе
9 требований / 19 сценариев; план и evidence —
[архив rename](../../openspec/changes/archive/2026-11-03-rename-svelte-shell-plugin/design.md).
Archive/spec sync доставлен в main через
[PR #69](https://github.com/antonsmolko/gost-spec/pull/69), commit `57c70bd`;
runtime/plugin и source.sha этим documentation outcome не менялись.
Датированные статусы ниже — история.

Переход на релизные теги [#70](https://github.com/antonsmolko/gost-spec/issues/70)
доставлен в main через [PR #73](https://github.com/antonsmolko/gost-spec/pull/73),
commit `ba02bbd`; план — merged PR #72. Все 9/9 задач завершены. Оба каталога
используют локальное дерево snapshot, версия плагина — 0.2.0 unreleased.
Полный implementation check — 90/90 на обоих Node; native evidence ограничен
изолированными loopback profiles, публичная GitHub установка не заявляется.

Change перенесён в [архив](../../openspec/changes/archive/2026-11-04-simplify-plugin-release-versioning/proposal.md)
с синхронизацией основной distribution spec: 11 требований / 27 сценариев.
[Ledger и evidence](../../openspec/changes/archive/2026-11-04-simplify-plugin-release-versioning/design.md)
сохраняют review dispositions и границы проверок. Archive/spec sync доставлен
через [PR #74](https://github.com/antonsmolko/gost-spec/pull/74), commit `82f9d7c`;
#70 закрыта. Этот documentation outcome не менял runtime/plugin/version.
Публичного release tag, публикации и применения к asc-admin не было.

Functional-core outcome — [#75](https://github.com/antonsmolko/gost-spec/issues/75),
английский skill `gost-functional-core` для FC-фич: отдельный plugin в общем
marketplace, независимый от Svelte. [OpenSpec-план](../../openspec/changes/archive/2026-11-04-add-functional-core-skill/proposal.md)
доставлен в main через PR #76 (`6ea9b31`). Реализация на ветке
`feature/gost-spec-75-functional-core-implementation`, prefix `[gost-spec-75]`,
7/7 после уточнения reducer unit tests: отдельный plugin/skill 0.1.0 unreleased, recipe и framework-free fixture.
Пример исправлен: четыре FC-файла фичи используют готовые эффекты приложения
с receivers; все effectors остаются на app level. ApiEffect API — отдельно в gost-kit.
Reducer unit tests используют готовые root/feature state factories с overrides,
проверяют чистый state/action → state/effects; app integration проверяется отдельно.
Независимое итоговое review этой правки завершено без actionable findings. Implementation
[PR #77](https://github.com/antonsmolko/gost-spec/pull/77) вмержен с разрешения
владельца, main `31930c4`. Change #75 синхронизирован и перенесён в архив
`2026-11-04-add-functional-core-skill`: 7/7. Новая основная
[FC specification](../../openspec/specs/functional-core-feature-development/spec.md)
содержит 7 требований /19 сценариев. В distribution spec изменён текст требования
Native marketplace installation in both harnesses: допускаются независимо
версионируемые плагины с сохранением identity/content/version shell; добавлен
shared-marketplace сценарий. Итого 11 требований /28 сценариев.
Архив #75 доставлен через [PR #82](https://github.com/antonsmolko/gost-spec/pull/82),
main `d4ea4ac`; #75 закрыта после проверки доставки. Full check — 102/102 на обоих Node;
consumer behaviour и native install/discovery обоих харнесов проверены отдельно.
Native evidence ограничен loopback Git source; public-host release не заявлен.
Shell skill сохраняется. Завершённый outcome —
[#78](https://github.com/antonsmolko/gost-spec/issues/78): уточнение proposed-контракта
компонентов/presenters/FC. [OpenSpec-план](../../openspec/changes/archive/2026-11-05-clarify-component-presenter-contract/proposal.md)
доставлен через PR #80 (main 4b5361a). Реализация на ветке
feature/gost-spec-78-component-presenter-implementation, prefix `[gost-spec-78]`,
6/6: proposed frontend-контракт/примеры и совместимость Svelte/FSD обновлены;
приёмка содержания Pending. Pure и отдельные Chromium probes, полный check
102/102 на обоих Node и package/link audit пройдены; independent review без findings.
Реализация вмержена через [PR #81](https://github.com/antonsmolko/gost-spec/pull/81),
main `82eda95`. По запросу владельца #78 синхронизирован и перенесён в
`2026-11-05-clarify-component-presenter-contract`, 6/6. Основной
[контракт компонентов](../../openspec/specs/frontend-component-presentation/spec.md)
содержит 7 требований/15 сценариев; остальные main specs не менялись.
Архив доставлен [PR #83](https://github.com/antonsmolko/gost-spec/pull/83),
main `f0a936c`; #78 закрыта после проверки доставки.
Content acceptance и release остаются отдельными решениями.
Завершённый skill outcome — [#79](https://github.com/antonsmolko/gost-spec/issues/79).
[План add-presenter-skill](../../openspec/changes/archive/2026-11-06-add-presenter-skill/proposal.md)
доставлен PR84/main `2add3a8`. Ветка реализации
`feature/gost-spec-79-view-presenter-implementation`, prefix `[gost-spec-79]`.
Выбран отдельный plugin `gost-view-presenter` 0.1.0 unreleased. Presenter выносит
логику подготовки данных для отображения в чистые функции с unit-тестами.
[Reference](../../plugins/gost-view-presenter/skills/gost-view-presenter/references/view-presenter.md)
содержит полный пример, `fixtures/view-presenter/` — рабочую Svelte5 проверку.
Реализация 6/6: skill/пример и третья поставка готовы, native loopback проверен
в Codex/Claude. Full check 114/114 на обоих Node; независимое review без findings.
Реализация доставлена [PR #85](https://github.com/antonsmolko/gost-spec/pull/85),
main `f3af7de`. Change синхронизирован и перенесён в архив
`2026-11-06-add-presenter-skill`; основной
[контракт skill](../../openspec/specs/component-presentation-development/spec.md)
содержит 7 требований и 15 сценариев. Доставка архива — [PR #86](https://github.com/antonsmolko/gost-spec/pull/86).
Реальные release/tag и применение к asc-admin остаются отдельными.
Технические работы не блокируют описание skills:
[#71](https://github.com/antonsmolko/gost-spec/issues/71) — упрощение до четырёх
пакетов (план на `feature/gost-spec-71-standard-package-layout`, сейчас пять),
[#62](https://github.com/antonsmolko/gost-spec/issues/62), читаемость всех
`scripts/` и `tests/helpers/`, и
[#63](https://github.com/antonsmolko/gost-spec/issues/63), размещение тестов рядом
с исходниками. Прежде чем устанавливать релизный тег в asc-admin, потребуется
отдельно одобренный выпуск и проверка публичного источника. Миграция бизнес-фич
не входит в перечисленные задачи.

Архитектурная база сохранена в историческом решении
[#30](https://github.com/antonsmolko/gost-spec/issues/30) и
[simplify-project-scope](../../openspec/changes/simplify-project-scope/proposal.md).
Общий контекст — [дизайн](../superpowers/specs/2026-10-11-engineering-standards-design.md)
и [roadmap](../superpowers/plans/2026-10-11-engineering-standards-independent-packages.md);
задачи закрытого этапа не задают текущую очередь реализации.

## Продукт

Пять independently versioned npm-пакетов документов: core/frontend/TypeScript/Svelte/Svelte SPA. Применение пакетов целиком, совместимость текстом README, ручные ссылки в AGENTS.md потребителя. CLI/config, resolver, manifests/schema и генерация не нужны для начального продукта. Планы на русском; публичные документы и диагностика на английском. Двуязычность — возможное дальнейшее развитие.

## Текущее состояние

- PR #29 добавил typed check; #9 закрыта, невыполненная часть Changesets теперь отслеживается #34.
- PR #31 и #30 завершили только согласование плана.
- #33 завершена PR #37: репозиторий переведён на пять документальных workspaces; каталоги/схемы/loader и tooling-заглушки удалены; README индексируют документы, statuses/levels перенесены в их заголовки без принятия содержания.
- Есть реальные tarball и offline-consumer tests; install-offline.ts используется только тестами.
- Версии всех пяти пакетов — 0.1.0. Тринадцать требований proposed, ноль accepted; публикации нет.
- #34 завершена PR #38: Changesets 3.0.3, штатные команды, независимые версии/changelog и две TS integration-проверки на временных fixtures. [Руководство](../../.changeset/README.md). #18 завершена PR #39: verification CI работает, оба Node jobs успешны; инструкция подготовки/ручного выпуска завершена #35/PR #40; реальной публикации нет. Зелёные тесты/merge плана не принимают стандарты и не разрешают публикацию.

## Ближайшие действия

Текущая очередь согласуется в #45: roadmap #1, постепенное накопление первого принятого набора #20 и отдельно одобренный выпуск #26. PR #41/#42 завершены: FRONTEND-ARCH-002 остаётся proposed; merge не является content acceptance. Читать [документ](../../packages/domains/frontend/architecture/presenter-composition.md) и [content approval](content-approval.md). Новые стандарты и их ревью начинаются с конкретной проблемы; массово принимать все drafts не требуется. Не начинать реализацию по номеру старой закрытой задачи. #20 остаётся открытой до минимум одного применимого accepted ID из каждой core/TypeScript/Svelte SPA; кандидаты не предрешают решения. npm-имена/версии пяти пакетов и historical evidence URLs сохраняются, старый GitHub URL перенаправляется. Исполняемые библиотеки разрабатываются отдельно в gost-kit по собственным конкретным задачам.

Неактуальные задачи закрыты как not planned; причины и история замен — в [roadmap](../superpowers/plans/2026-10-11-engineering-standards-independent-packages.md#отложенные-работы).

PR #48/#47 добавил [TS-TYPES-002](../../packages/technologies/typescript/docs/type-aliases.md): type по умолчанию, interface для требуемого declaration merging. Точный текст остаётся proposed; реализация #47 не закрывает #20 и не разрешает выпуск. OpenSpec change — [prefer-type-aliases](../../openspec/changes/prefer-type-aliases/proposal.md).

PR #50/#49 добавил [TS-FUNCTIONS-001](../../packages/technologies/typescript/docs/arrow-functions.md): предпочтение const-bound arrow functions ради единообразия, уровень recommended; обычные функции допустимы без обоснования. OpenSpec — [prefer-arrow-functions](../../openspec/changes/prefer-arrow-functions/proposal.md). Оба новых стандарта остаются proposed; принятия содержания и закрытия #20 нет.

## Принятие и выпуск

Принятие содержания и сохранение чернового статуса — по [content approval](content-approval.md) и [inventory](requirements-inventory.md). Gates первого выпуска и проверка реальных артефактов закреплены в [#26](https://github.com/antonsmolko/engineering-standards/issues/26); infrastructure/fixture success их не заменяет.

## Проверки и рабочий процесс

Только Node ^26.0.0. Проверяются нижняя граница 26.0.0 и закреплённая .node-version 26.11.1. Старые Node не поддерживаются. npm ci --ignore-scripts подготавливает зависимости/cache; npm run check проверяет типы, текущую согласованность и весь suite, включая настоящие packed artifacts/external consumers. Пустой offline cache даёт guidance. Исторические результаты нельзя выдавать за свежие.

Изменения в issue-scoped ветках от main, commits [gost-spec-<issue>]: <English description>. Читать AGENTS.md, при behavior changes запускать RED до реализации, после — GREEN/full suite. Перед завершением независимо проверять полный результат и согласованность документов/задач отдельно от runtime-тестов. Без merge/publish, tags или credentials/protection без явного разрешения. Потребитель и staff-ветка asc-admin не меняются.

## История

[Прежний handoff](https://github.com/antonsmolko/engineering-standards/blob/d483438/docs/architecture/2026-10-11-session-handoff.md) — исторический снимок CLI-плана. Review ledgers PR #3/#27/#29 остаются на месте, reviewer-confirmed closures не переоткрываются. Их старые runtime API не являются текущими требованиями. Приватный docs-review не публикуется и не является публичной основой; основание нового scope — #30/PR #31.

## Дополнение 2026-10-22: common types и guard

Снимок проверен: PR #50 merged, #49 closed; новая локальная ветка
feature/gost-spec-common-utilities создана от origin/main. Добавлен proposed
TS-COMMON-001, required: @gost-kit/common helpers/guards при точной эквивалентности
для проектов, явно выбравших эту policy; объединённые value/type imports. См.
[change](../../openspec/changes/archive/2026-10-31-reuse-common-types-and-guards/proposal.md).
Прежнее Local-only положение guard и его rationale сохранены; pending предложение
их не заменяет. Правило «один публичный тип — один файл» остаётся конвенцией
gost-kit, не обязанностью потребителя. Принято 0 требований.
Текст pending, имя библиотеки сверено по локальной release-preparation ревизии;
публикация не предполагается.

## Review-исправления 2026-10-31

Замечания к TS-COMMON-001 отслеживаются в [#52](https://github.com/antonsmolko/gost-spec/issues/52),
исключение локальных IDE/agent/review материалов — отдельный outcome
[#53](https://github.com/antonsmolko/gost-spec/issues/53). Carrier-ветка
`feature/gost-spec-51-state-foundation-plan`, retained prefix `[gost-spec-52]`;
критерии и закрытие #51 не меняются. Результаты не объединяются в один будущий
implementation PR. Критерии #20/#26, версии пакетов и approval gates сохранены.
Канонический [review ledger](../../openspec/changes/archive/2026-10-31-reuse-common-types-and-guards/review.md)
содержит новые findings и сохраняет историю предыдущего раунда.
Change #52 архивирован 2026-10-31 после 6/6 задач. `skip_specs: true`: дельт
OpenSpec нет, синхронизация не выполнялась. TS-COMMON-001 остаётся proposed,
решение владельца — Pending; прежние Local-only и rationale сохранены.

## Skill подключения fc/shell — #54

После согласования плана владелец явно вызвал apply для
[integrate-svelte-spa-state-foundation](../../openspec/changes/archive/2026-10-31-integrate-svelte-spa-state-foundation/proposal.md).
Implementation [#54](https://github.com/antonsmolko/gost-spec/issues/54), ветка
`feature/gost-spec-54-state-foundation-skill`, база `15d5630`; это отдельный outcome
поверх ранее сохранённых #51/#52/#53, их criteria/closure не расширяются.

Change перенесён в архив 2026-10-31 после выполнения всех 12 задач. Актуальный
контракт — [svelte-spa-state-foundation](../../openspec/specs/svelte-spa-state-foundation/spec.md):
8 требований и 8 сценариев; их текст и Purpose сохранены из согласованной дельты.

Исходный [skill](../../plugins/gost-svelte-shell/skills/gost-svelte-shell/SKILL.md) подключает пустую
основу к существующему Svelte 5 SPA; [API recipe](../../plugins/gost-svelte-shell/skills/gost-svelte-shell/references/foundation.md)
фиксирует проверенный development snapshot gost-kit. Незакоммиченная параллельная
работа в sibling gost-kit не менялась: tarballs собраны из отдельного git archive
ревизии `7eca0ea`. Baseline SPA и поведенческие проверки synthetic, без доступа к
asc-admin или копирования его материалов.

Агент без skill выполнил подключение, но оставил dispatch/effects непроверенными.
Со skill другой агент проверил их через disposable browser probe; повторное
применение сохранило все 15 source/config hashes. Missing-artifact сценарий
завершился явным incomplete без изменения файлов. Full check — 48/48 на Node
26.0.0 и 26.11.1; внешний target/probe прошли check/build/Chromium. Независимое
review полного результата завершено без actionable findings; evidence и
ограничения — в [design ledger](../../openspec/changes/archive/2026-10-31-integrate-svelte-spa-state-foundation/design.md).

Skill пока не отдельный публикуемый пакет и не часть пяти npm workspaces.
Его упаковка/независимая версия, применение в реальном потребителе и миграция
фич — последующие согласуемые работы. Нормативные статусы и gates #20/#26 сохранены.

Follow-up review #54 явно закрепляет `reuseExistingServer: false` в fixture:
занятый 4187 должен останавливать проверку до выполнения cases. Проверенный
Playwright 1.64.1 уже отклонял занятый URL при отсутствии опции; ранние результаты
не считаются недействительными из-за предполагаемого default reuse. Отказ до/после
изменения, положительные target/probe cases и full suite повторно проверены;
независимое review без замечаний. Все пять dispositions — в том же design ledger.


## Упаковка plugin — #55, 2026-11-01

Завершённый [change](../../openspec/changes/archive/2026-11-01-package-state-foundation-plugin/proposal.md)
реализован на carrier `feature/gost-spec-54-state-foundation-skill`, prefix
`[gost-spec-52]`. Единственный skill/recipe перенесён без изменения bytes в
`plugins/gost-svelte-spa-state/skills/`; plugin 0.1.0 имеет два manifests,
LICENSE/README/icon и собственный changelog. Каталоги находятся в
`.agents/plugins/marketplace.json` и `.claude-plugin/marketplace.json`.
Только публичный marketplace.json разрешён внутри ignored .agents.

Подготовленный content commit — `385a0bce81febdad67013f59bc6623a60021cddb`;
Claude source.sha закрепляет его. Следующий catalog commit должен содержать
идентичное plugin tree для Codex. Content commit и catalog commit `d48b9bd` запушены в feature-ветку.
Отдельный выпуск и native установка из публичного GitHub source не подтверждены. Native install/discovery,
повтор, patch update и rollback проверены на loopback Git source в disposable
профилях Codex 0.166.0 и Claude 2.1.308; оба поставляют один skill с namespace
`gost-svelte-spa-state:gost-svelte-spa-state`. Ошибочный старый отрицательный
Codex inventory отозван: причиной была перезапись config тестовым helper.

Read-only gate проверяет полное Git tree pin, metadata и файловые границы;
полный suite включает реальные document tarballs/external consumers. Актуальные
результаты, ограничения, issue edits и review — в [design ledger](../../openspec/changes/archive/2026-11-01-package-state-foundation-plugin/design.md).
Пять npm-пакетов и контракт fc/shell не менялись. asc-admin не подключён,
миграция фич не выполнялась. Apply завершён: 13/13. Реализация слита в main;
локальное архивирование выполнено 2026-11-01 по явному запросу владельца.
Публикация и применение к asc-admin требуют отдельных указаний.


Дополнение после восстановления GitHub MCP: live #55/#54 синхронизированы с
реализованным source.sha контрактом, native evidence и новым canonical path;
ранние 4/13 и 6/13 записи помечены historical. Обе issues открыты;
implementation [PR #56](https://github.com/antonsmolko/gost-spec/pull/56) выделен отдельно.
Локальный outcome завершён: 13/13, финальное независимое review без actionable
findings. Свежий full check — 72/72 на Node 26.0.0 и 26.11.1; подробности —
[tasks](../../openspec/changes/archive/2026-11-01-package-state-foundation-plugin/tasks.md)
и [design](../../openspec/changes/archive/2026-11-01-package-state-foundation-plugin/design.md)
архивированного change. Commit C каталогов/проверок — `d48b9bd`;
после интеграции выполнен archive с синхронизацией distribution spec.


## Интеграция outcomes — 2026-11-01

Владелец явно запросил интеграцию после создания PR #56. Исходные outcomes
разделены в [#57](https://github.com/antonsmolko/gost-spec/pull/57) (план #51),
[#58](https://github.com/antonsmolko/gost-spec/pull/58) (гигиена #53),
[#59](https://github.com/antonsmolko/gost-spec/pull/59) (common #52),
[#60](https://github.com/antonsmolko/gost-spec/pull/60) (skill #54) и
[#61](https://github.com/antonsmolko/gost-spec/pull/61) (план plugin #55).
Текущее состояние merges/CI проверять по этим PR и #56. Дерево собранной базы
побайтово совпадает с 3a52702; обычный merge сохраняет исходную carrier history
и неизменяемый source.sha P. После каждой ступени следующий PR переводится на
main и проверяется относительно актуальной базы. Разделение независимо
проверено; одна ошибка раннего handoff исправлена и reviewer-confirmed closed.
Разрешение merge этих outcomes не принимает proposed стандарты и не разрешает
публикацию, release tags или применение skill к asc-admin.

## Архив plugin distribution — 2026-11-01

По явному запросу владельца и выбору «Синхронизировать и архивировать» change #55
перенесён в `openspec/changes/archive/2026-11-01-package-state-foundation-plugin/`.
Основной [контракт поставки](../../openspec/specs/state-foundation-plugin-distribution/spec.md)
создан из согласованной дельты: Purpose, все 8 требований и 14 сценариев
сохранены без изменения текста. Все artifacts complete, задачи 13/13.
Исходный fc/shell capability contract, plugin bytes, source.sha и пять npm-версий
не менялись. Архив не означает публикацию или применение к asc-admin.

## Переименование Svelte shell — #64

Исторический снимок реализации 2026-11-01 до README-коррекции P2 и repair68;
текущее состояние приведено в «Откуда продолжать» и архивном ledger.

Новый canonical source — `plugins/gost-svelte-shell/skills/gost-svelte-shell/`.
Content commit P — `9007936e0d4e4732d9271de8e0222c5b96c418ea`; Claude catalog
закрепляет этот SHA, Codex использует идентичное дерево новой поставки.
Плагин и skill имеют имя `gost-svelte-shell`, marketplace остаётся `gost`, версия
новой идентичности — 0.1.0 unreleased. Для старых установок нужен явный переход
uninstall/install; инструкции — в [plugin README](../../plugins/gost-svelte-shell/README.md).
Это смена identity без изменения fc/shell, library compatibility или SPA scope.
Основная distribution spec пока хранит прежнюю поставку; её MODIFIED/ADDED
контракт обновится при последующей синхронизации дельты #64. Код приложения
не менялся, native fresh install/migration/incomplete/rollback проверены в обоих
харнесах в disposable profiles. Полный check — 72/72 на обоих Node; независимое
review без открытых findings. P9007936 и catalog Ce781b2e сохранены и запушены
для PR #66; актуальная archive base — PR #65. После доставки rename выполняется
отдельный archive/sync его дельты.

## Совместимость typed dispatch — #109

[Короткий план](../../openspec/changes/archive/2026-11-16-update-skills-for-typed-dispatch/design.md) обновляет три skills и реальные внешние consumers на common@0.4.0 / svelte@0.3.0. Версии этой поставки: FC 0.3.0 / shell 0.4.0 / feature 0.2.0; presenter и пять нормативных npm versions сохраняются. Ранее выпущенный snapshot #106 остаётся неизменным; состав и статус выпуска — ниже.

Реализация #109 доставлена [PR #111](https://github.com/antonsmolko/gost-spec/pull/111), ранее stacked на [отчёт PR #110](https://github.com/antonsmolko/gost-spec/pull/110). #110 доставлен как `3b200af`; #111 переключён на main и вмержен как `3a4ec55` после обеих Verify jobs; post-merge root 121/121, strict 16/16 и аудит ссылок 176/306/36/0 на дереве `3a4ec55` прошёл; #109 закрыта. Review-правки и итоговое evidence — в design #109.

Archive/sync #106/#109 доставлен PR #113/main `4cfe0ee`; [отчёт](2026-11-16-archive-typed-dispatch.md). Проверены дерево и archive anchors; current canonical URLs #106/#109 обновлены на фактический SHA доставки.

Выпуск #112: FC 0.3.0 / shell 0.4.0 / feature 0.2.0 / presenter 0.1.1.
[PR #114](https://github.com/antonsmolko/gost-spec/pull/114) доставлен после обеих
Verify jobs; три immutable tags опубликованы на
`2dee4ab890de24aaea71c85aca966c3f77dbf0c1` и каждый проверен в обоих hosts.
[Инструкция](../plugin-releases.md), [evidence](../../openspec/changes/archive/2026-11-17-prepare-typed-dispatch-release/design.md#published-typed-dispatch-release).

Отдельное разрешение владельца на эти теги — private input, not a public basis;
публичный scope — [#112](https://github.com/antonsmolko/gost-spec/issues/112).
Отчёт [PR #115](https://github.com/antonsmolko/gost-spec/pull/115) доставлен
в main `d445549`; дерево и якоря проверены, canonical links обновлены, #112 закрыта.
Release change архивирован через [PR #116](https://github.com/antonsmolko/gost-spec/pull/116)
в main `2067c2e`. Все четыре задачи завершены. Применение к asc-admin — в его сессии.
