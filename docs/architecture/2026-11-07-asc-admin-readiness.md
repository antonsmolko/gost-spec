# Очередь подготовки skills для asc-admin

Обновлено 2026-12-09. Статусы отражают проверенные checkpoint, а не только
open/closed в GitHub. Учёт общий для двух сессий: изменения gost-kit выполняются
в его сессии. Источник требований фичи — [#88](https://github.com/antonsmolko/gost-spec/issues/88).
Таблица обновляется при начале работы, создании PR, review, merge и проверке поставки.

| Очередь | Репозиторий / задача | Статус | Результат / зависимость |
| --- | --- | --- | --- |
| S1 | [gost-spec #87](https://github.com/antonsmolko/gost-spec/issues/87) | Завершена: реализация PR #91, archive/sync [PR #92](https://github.com/antonsmolko/gost-spec/pull/92), main `ae92862`; 6/6 | [Архив](../../openspec/changes/archive/2026-11-08-connect-store-context-and-published-packages/proposal.md); опубликованная связка, src/store и context |
| S2 | [gost-spec #93](https://github.com/antonsmolko/gost-spec/issues/93) | Завершена: реализация [PR #94](https://github.com/antonsmolko/gost-spec/pull/94), архив [PR #95](https://github.com/antonsmolko/gost-spec/pull/95), main `839c7c8`; 3/3; issue закрыта | [Архив](../../openspec/changes/archive/2026-11-08-refresh-functional-core-api-recipe/proposal.md); onSuccess/onError, реальный published ApiEffect/createApiHandler и проверка примеров; не зависит от mapper extension |
| S3 | [gost-spec #96](https://github.com/antonsmolko/gost-spec/issues/96) | Реализация доставлена [PR #98](https://github.com/antonsmolko/gost-spec/pull/98), main `6ca71a6`; sync/archive доставлен [PR #99](https://github.com/antonsmolko/gost-spec/pull/99), main `02591a2`; issue закрыта после проверки доставки | FC operations/factory/createApiEffector и shell factory/reset/onError на npm common@0.3.0/svelte@0.2.0; [план](../../openspec/changes/archive/2026-11-09-update-skills-for-published-kit-v3/proposal.md) |
| S4 | [gost-spec #97](https://github.com/antonsmolko/gost-spec/issues/97) | Выпуск опубликован и проверен: FC 0.2.0 / shell 0.3.0; [финальный отчёт PR #101](https://github.com/antonsmolko/gost-spec/pull/101) доставлен в main `2923ff0`; issue закрыта | Независимые версии/changelog, native/public-host установка и теги проверены после отдельного approval; далее обновление skills в asc-admin |
| S5 | [gost-spec #89](https://github.com/antonsmolko/gost-spec/issues/89) | Отложена | После проверки навигации в asc-admin #72 и решения о выносе общего контракта; middleware не предписана |
| S6 | [gost-spec #88](https://github.com/antonsmolko/gost-spec/issues/88) | Реализация доставлена [PR #104](https://github.com/antonsmolko/gost-spec/pull/104), main `f45ef7a`; 7/7, issue закрыта. Archive/sync доставлен [PR #105](https://github.com/antonsmolko/gost-spec/pull/105), main `2ebe704`; canonical links закреплены на SHA доставки | [Архив](../../openspec/changes/archive/2026-11-15-add-modular-feature-skill/proposal.md), [основная спецификация](../../openspec/specs/modular-feature-development/spec.md): 8 требований / 16 сценариев; gost-feature 0.1.0 опубликован в #106 |
| S7 | [gost-spec #106](https://github.com/antonsmolko/gost-spec/issues/106), prerequisite [#102](https://github.com/antonsmolko/gost-spec/issues/102) | PR #107/#108 вмержены; четыре тега опубликованы на `f1c6f93`, все проверены в обоих hosts; итоговый отчёт PR #110 доставлен в main `3b200af`, #106 закрыта | feature 0.1.0 / FC 0.2.1 / shell 0.3.1 / presenter 0.1.1; [evidence](../../openspec/changes/archive/2026-11-16-prepare-feature-plugin-release/design.md#published-feature-release) |
| S8 | [gost-spec #109](https://github.com/antonsmolko/gost-spec/issues/109) | Доставлена PR #111/main `3a4ec55`; issue закрыта, archive/sync доставлен PR #113/main `4cfe0ee` | Новый dispatch из gost-kit #44; npm common@0.4.0 / svelte@0.3.0; [поставка #112](#выпуск-112) |
| S9 | [gost-spec #112](https://github.com/antonsmolko/gost-spec/issues/112) | [Опубликованная поставка #112](#выпуск-112) | FC 0.3.0 / shell 0.4.0 / feature 0.2.0 на common 0.4.0 / svelte 0.3.0 |
| S10 | [gost-spec #117](https://github.com/antonsmolko/gost-spec/issues/117) | Доставлена [PR #118](https://github.com/antonsmolko/gost-spec/pull/118), main `15c783a`; issue закрыта | Примеры тестов по полям результата в gost-view-presenter и gost-feature |
| S11 | [gost-spec #62](https://github.com/antonsmolko/gost-spec/issues/62) | План [PR #119](https://github.com/antonsmolko/gost-spec/pull/119) доставлен main `771c739`; реализация 5/5, [PR #120](https://github.com/antonsmolko/gost-spec/pull/120) доставлен main `e400dbc`, #62 закрыта; [archive PR #121](https://github.com/antonsmolko/gost-spec/pull/121) доставлен main `55a1a20`; archive SHA/якоря проверены, canonical pointers обновлены | [scripts и tests/helpers](../../openspec/changes/archive/2026-11-22-refactor-repository-scripts/design.md); размещение тестов #63 отдельно |
| S12 | [gost-spec #123](https://github.com/antonsmolko/gost-spec/issues/123) | Реализация 5/5 доставлена [PR #124](https://github.com/antonsmolko/gost-spec/pull/124), main `ec6a448`; #123 закрыта; sync/archive доставлен [PR #125](https://github.com/antonsmolko/gost-spec/pull/125), main `517989f`; delivery проверена | [common 0.5.0 / svelte 0.3.1](../../openspec/changes/archive/2026-11-28-update-skills-for-kit-v5/design.md): responsePipeline, appErrors, onFailure; выпуск доставлен отдельно в [#126](https://github.com/antonsmolko/gost-spec/issues/126) / S13 |
| S13 | [gost-spec #126](https://github.com/antonsmolko/gost-spec/issues/126) | 4/4: подготовка [PR #127](https://github.com/antonsmolko/gost-spec/pull/127) доставлена main `203a68f`; четыре тега опубликованы, каждый проверен в обоих hosts; [итоговый отчёт PR #128](https://github.com/antonsmolko/gost-spec/pull/128) доставлен main `da48dbc`, canonical pointers проверены, #126 закрыта; [архив PR #129](https://github.com/antonsmolko/gost-spec/pull/129) доставлен main `373e606` | [Опубликованный выпуск и evidence](../../openspec/changes/archive/2026-11-29-prepare-kit-v5-skill-release/design.md#published-kit-v5-release): FC 0.4.0 / shell 0.5.0 / feature 0.3.0 / presenter 0.1.2; [установка](../plugin-releases.md) |
| S14 | [gost-spec #130](https://github.com/antonsmolko/gost-spec/issues/130) | План [PR #135](https://github.com/antonsmolko/gost-spec/pull/135) доставлен main `4969cbe`; реализация доставлена [PR #136](https://github.com/antonsmolko/gost-spec/pull/136), main `21ba89a`; issue закрыта | [Change](../../openspec/changes/update-skills-for-kit-v8/proposal.md), 6/6: API/config/onRequest и npm common 0.8.0 / svelte 0.3.4; проверки и review завершены; выпуск #134, sync/archive отдельно |
| S15 | [gost-spec #131](https://github.com/antonsmolko/gost-spec/issues/131) | План [PR #137](https://github.com/antonsmolko/gost-spec/pull/137) доставлен main `a949007`; реализация 4/4 доставлена [PR #138](https://github.com/antonsmolko/gost-spec/pull/138), main `f296970`; issue закрыта | [Change](../../openspec/changes/use-shared-application-effects/proposal.md): AppEffect/navigation/reporter; npm/runtime/browser checks и независимые skill evaluations пройдены; выпуск #134, sync/archive отдельно |
| S16 | [gost-spec #132](https://github.com/antonsmolko/gost-spec/issues/132) | План [PR #139](https://github.com/antonsmolko/gost-spec/pull/139) доставлен main `47eb99e`; реализация 4/4 доставлена [PR #140](https://github.com/antonsmolko/gost-spec/pull/140), main `30af496`; issue закрыта | [Evidence и review](../../openspec/changes/document-store-import-boundaries/design.md#implementation-review): opt-in проверка границ импортов store; config/config-svelte 0.6.0, boundaries 7.0.0 |
| S17 | [gost-spec #133](https://github.com/antonsmolko/gost-spec/issues/133) | План [PR #141](https://github.com/antonsmolko/gost-spec/pull/141) доставлен main `741bea1`; реализация 3/3 в [PR #142](https://github.com/antonsmolko/gost-spec/pull/142), доставлена в main `5cb6dd1` | [Change](../../openspec/changes/align-skill-example-spacing/proposal.md): оформление примеров четырёх skills, опубликованный spacing config/config-svelte 0.6.0 |
| S18 | [gost-spec #134](https://github.com/antonsmolko/gost-spec/issues/134) | [Подготовка пяти плагинов](../../openspec/changes/prepare-kit-v8-skill-release/design.md) в [PR #146](https://github.com/antonsmolko/gost-spec/pull/146) в main `86b1133` | [Пять тегов опубликованы](../../openspec/changes/prepare-kit-v8-skill-release/design.md#published-release), отчёт на review |
| S19 | [gost-spec #143](https://github.com/antonsmolko/gost-spec/issues/143) | План [PR #144](https://github.com/antonsmolko/gost-spec/pull/144) в main `4ef621d`, [реализация 4/4 в PR #145](https://github.com/antonsmolko/gost-spec/pull/145) в main `38736e8` | [gost-logging](../../openspec/changes/add-logging-skill/proposal.md): plugin 0.1.0 опубликован в #134, общий стандарт остаётся proposed |
| K1 | [gost-kit #35](https://github.com/antonsmolko/gost-kit/issues/35) | Реализована и закрыта 2026-11-08; [PR #36](https://github.com/antonsmolko/gost-kit/pull/36) вмержен | API-операция с mapper и доменным типом onSuccess; API включён в common@0.3.0; consumer compatibility проверяется в #96 |
| K2 | [gost-kit #32](https://github.com/antonsmolko/gost-kit/issues/32) | Реализована и закрыта; reset доступен в npm common@0.3.0/svelte@0.2.0, consumer checks — #96 | Общий reset({ excluded }), без правил навигации |
| A1 | [asc-admin #72](https://github.com/antonsmolko/asc-admin/issues/72) | В очереди; задача перенесена из gost-kit #33 | Сначала навигация в приложении, затем решение о библиотечном выносе; #89 отложена |
| Позже | [gost-kit #34](https://github.com/antonsmolko/gost-kit/issues/34) | Отложена | Persisted state, версии/миграции и storage adapters; текущую очередь не блокирует |

## Обновление asc-admin

Для всех пяти плагинов выбрать один тег `gost-feature-v0.4.0` в Codex и Claude.
[Смена регистрации](../plugin-releases.md#change-an-existing-registration) включает
повторную установку выбранных плагинов. После перезапуска сверить версии с
[таблицей выпуска](../plugin-releases.md#five-plugin-release). Зависимости и код
asc-admin при проверке поставки не изменялись.

## Предыдущая поставка #106

#102 завершена через PR #107/main `7ee001d`. Подготовка #106 доставлена PR #108
в main `f1c6f936b408f61f063089eded234ad23bf6e076`. Владелец отдельно разрешил
публикацию этого SHA и состава (private input, not a public basis; публичный scope —
[#106](https://github.com/antonsmolko/gost-spec/issues/106), [evidence](../../openspec/changes/archive/2026-11-16-prepare-feature-plugin-release/design.md#published-feature-release)): feature 0.1.0 / FC 0.2.1 / shell 0.3.1 /
presenter 0.1.1. Четыре тега опубликованы и проверены по remote objects/peeled SHA.
Каждый тег проверен в Codex и Claude с установкой/повтором всех четырёх plugins,
полными картами файлов, выбранным ref/commit и discovery/details. Семь профилей
прошли с первого раза; Codex/shell прошёл в новом профиле после двух сетевых
таймаутов. Старые теги и личные профили сохранены. [Команды и evidence](../../openspec/changes/archive/2026-11-16-prepare-feature-plugin-release/design.md#published-feature-release).
Итоговый отчёт PR #110 доставлен в main `3b200af`; дерево совпало с review, post-merge проверки прошли; canonical links обновлены, #106 закрыта.

[Установку и обновление](../plugin-releases.md) можно выполнять в сессии asc-admin.
Этот snapshot проверен на common@0.3.0 / svelte@0.2.0; обновление runtime приложения
не входит в установку plugins. Новый dispatch опубликован в common@0.4.0 /
svelte@0.3.0; связанная совместимость описана в #109, историческая поставка этой связки —
в разделе [«Выпуск #112»](#выпуск-112).
Прежние #88/#96/#97 завершены; #89 и persisted state отложены, навигация — asc-admin #72.

Проверки runtime/браузера #88/#96 остаются свидетельствами своих поставок;
финальные native проверки #106 подтверждают доставку документации и skills,
а не запуск модели или изменение asc-admin. Версии пяти нормативных npm-пакетов
не менялись. Состояние review/публикации #109 отражается отдельно от #106.

## Совместимость #109 — typed dispatch

FC/shell/feature skills и fixtures обновлены на npm common@0.4.0 / svelte@0.3.0;
реализация доставлена PR #111/main `3a4ec55`. Presenter и пять нормативных
npm packages сохранены; snapshot #106 и его теги не изменены.
[План и evidence](../../openspec/changes/archive/2026-11-16-update-skills-for-typed-dispatch/design.md).
Состав и статус поставки #112 — в разделе [«Выпуск #112»](#выпуск-112).

Archive/sync #106/#109 доставлен PR #113/main `4cfe0ee`: оба change перенесены в архив, три основные спецификации синхронизированы. FC: 9 требований / 25 сценариев; shell: 10 / 19; feature: 8 / 17. Дерево доставки, archive anchors и post-merge проверки подтверждены; current canonical URLs обновлены.

На этапе подготовки #112 сохранены назначенные minor versions; изменены только changelog headings и release guidance/checkpoints. Архивный prerequisite PR #113 и подготовка #114 доставлены; публикация #112 описана ниже.

## Выпуск #112

PR #114 доставлен в main `2dee4ab890de24aaea71c85aca966c3f77dbf0c1` после
обеих CI jobs. По отдельному разрешению владельца (private input, not a public
basis; публичный scope — [#112](https://github.com/antonsmolko/gost-spec/issues/112),
[evidence](../../openspec/changes/archive/2026-11-17-prepare-typed-dispatch-release/design.md#published-typed-dispatch-release))
три immutable tags опубликованы на этом SHA. Каждый установлен в Codex и Claude:
6 успешных профилей, 24 полные карты / 198 файлов, actual ref/HEAD и discovery
совпали; personal fingerprints сохранены. [Установка](../plugin-releases.md).
Отчёт [PR #115](https://github.com/antonsmolko/gost-spec/pull/115) доставлен
в main `d445549`: дерево и якоря проверены, canonical links обновлены, #112 закрыта.
Release change архивирован через [PR #116](https://github.com/antonsmolko/gost-spec/pull/116)
в main `2067c2e`. Все четыре задачи завершены.
Применение к asc-admin выполняется в его сессии.

## Выпуск #126

Подготовка PR #127 доставлена в main `203a68f3ebe0e1cabc10626addf16503a0c70310`.
Владелец отдельно разрешил публикацию этого точного SHA и четырёх тегов
(private input, not a public basis; публичный scope — [#126](https://github.com/antonsmolko/gost-spec/issues/126),
[evidence](../../openspec/changes/archive/2026-11-29-prepare-kit-v5-skill-release/design.md#published-kit-v5-release)).
Теги FC 0.4.0 / shell 0.5.0 / feature 0.3.0 / presenter 0.1.2 опубликованы;
для каждого тега все четыре plugins установлены и повторно установлены в отдельных
Codex/Claude профилях. Все восемь профилей, выбранные refs/HEAD, discovery/details
и 32 полные карты / 264 файла проверены. Старые теги и personal fingerprints
сохранены. [Финальный отчёт PR #128](https://github.com/antonsmolko/gost-spec/pull/128) доставлен в main `da48dbc`; canonical pointers проверены, #126 закрыта. [Archive PR #129](https://github.com/antonsmolko/gost-spec/pull/129) доставлен main `373e606`; merge 28.11.2026 (UTC), состояние проверено 06.12.2026.

Сессия asc-admin может [обновить marketplace](../plugin-releases.md#change-an-existing-registration)
на gost-feature-v0.3.0: он выбирает все четыре новые версии. Установка skills
не меняет runtime dependencies, авторизацию или код приложения. Проверки
native доставки не заменяют runtime evidence из #123/#117.
