# Opt-in store import boundaries

## Context

Основание — [#132](https://github.com/antonsmolko/gost-spec/issues/132).
Prerequisite #131 доставлена через [PR #138](https://github.com/antonsmolko/gost-spec/pull/138)
в main `f2969706740c8d8e967e89ffe1964032f65b351f`; issue закрыта.
Source skills используют common 0.8.0 / svelte 0.3.4, но ещё не выпущены.
Этот change не меняет их runtime baseline. Дельты #130/#131 ещё не синхронизированы
с main specs: старые номера совместимости в main specs — известный checkpoint,
не повод менять совместимость в #132.

Официальная основа, проверенная 07.12.2026:

- [GOST README: готовый пример helper](https://github.com/antonsmolko/gost-kit/blob/2b1023d7ca0294afee60a180376d2cf27da954a3/packages/eslint-config/README.md#store-import-boundaries-opt-in),
  [implementation и узкие роли](https://github.com/antonsmolko/gost-kit/blob/2b1023d7ca0294afee60a180376d2cf27da954a3/packages/eslint-config/src/create-store-boundary-policies.ts),
  [upstream consumer tests](https://github.com/antonsmolko/gost-kit/blob/2b1023d7ca0294afee60a180376d2cf27da954a3/packages/eslint-config/src/create-store-boundary-policies.test.ts).
- [Boundaries 7.0.0: dependencies и last-match](https://github.com/javierbrea/eslint-plugin-boundaries/blob/master/packages/website/versioned_docs/version-7.0.0/rules/dependencies.md).
  Это maintained upstream versioned documentation; конкретный GOST пример выше
  задаёт совместимую policy syntax. Нельзя смешивать его с другими версиями API.
- npm tarball `@gost-kit/eslint-config@0.6.0` получен; package.json содержит
  peer `eslint-plugin-boundaries: 7.0.0`, ESLint `^10.14.0`, TS `^5.9.3`, Node
  `^26.0.0`. В tarball config-svelte 0.6.0 подтверждены re-export helper и
  StoreBoundaryOptions, dependency config 0.6.0 и peer Svelte `^5.57.2`;
  исполнение внешнего consumer проверяется при apply.
  Context7 lookup завершился fetch error; контракт сверяется по этим первичным
  источникам, не по предполагаемому ответу Context7.

## Goals / Non-Goals

**Goal:** проверяемое дополнение к существующей матрице импортов, без второго
store, публичных лазеек к factory/provider и переноса root contracts в shared.

**Non-goals:** миграция приложения на FSD, обязательное внедрение ESLint,
локальные копии library rules, собственный lint plugin, весь ESLint для gost-spec,
новая версия runtime, guards/reset timing, маскировка логов и публикация skills.

## Decisions

### Подключение существующего helper

Выбранный для review подход: документировать `createStoreBoundaryPolicies`
поверх существующей матрицы. Это прямо соответствует #132 и не меняет lint policy
потребителя за пределами store. Это предложение плана, не отдельное одобрение владельца.

Альтернативы: полный `frontend/fsd` profile уже доступен в актуальных пакетах,
но его внедрение меняет больше правил, чем требуется #132; копирование разрешений
в проект создаёт вторую реализацию и отвергнуто. Доступность полных профилей
не объявлять будущей: устаревшее ограничение issue уточняется в этом planning PR.

Рецепт проверяется на точных config 0.6.0 / config-svelte 0.6.0 и boundaries 7.0.0.
Внешний consumer хранит package/lock, точные ESLint/TS/Svelte/parser/resolver
версии и runtime baseline; зависимости устанавливаются из npm, не workspace.
Root gost-spec не получает ESLint dependency и новую lint-команду.
При другой среде потребителя сначала проверяются его peer/engine и фактический
public API; рецепт не запускает upgrade скрытой частью подключения shell.

### Контракт входов и результатов

Входы — существующий config/tsconfig, классифицированные модули, реальные пути
store и потребителей, исходная матрица allow/deny. Они принадлежат проекту;
synthetic paths служат примером, не являются доверенными defaults для любого SPA.
Сначала проверяются resolver, include/ignore, классификация всего store,
публичные entrypoints и пересечения role selectors. Отсутствие нужных данных
даёт конкретный incomplete для opt-in проверки, без самовольной перестройки проекта.

| Роль | Разрешение | Что остаётся запрещено |
| --- | --- | --- |
| Business component | Runtime public context entrypoint с useStore | Bootstrap, provider, factory, private modules |
| Middleware | `import type` RootStore из public entrypoint | Runtime/mixed import и вызов Svelte context вне инициализации |
| Reducer | `import type` root FC contracts | Runtime store, bootstrap, state factory |
| Reducer test | Root FC types и runtime state factory | Bootstrap/provider, private modules |
| Composition root | Только объявленные public/types/state/bootstrap entrypoints | Любой не объявленный private module |
| Store implementation | Собственные внутренние модули | Автоматическое разрешение store → e2e |

Middleware получает один существующий store аргументом context; локальный
SessionStore/store facade, новый provider или отдельный feature store не нужны.
Shared/UI-kit и обычные tests не получают store access через широкие glob-паттерны.
`import type { RootStore }` проверяется отдельно от `import { type RootStore }`:
для зафиксированного peer второй вариант считается value import. Проверки
не обещают контролировать отдельные export names, function calls или identity
экземпляра — библиотечная политика проверяет путь и import kind.

Успех: ожидаемые imports проходят, запрещённые получают именно boundary diagnostic,
а исходные non-store restrictions сохраняются. Missing role/target не выдаёт
allowance. Ошибка загрузки config, unresolved import, ignored file или exception
runner — ошибка проверки, а не успешное подтверждение запрета. Не добавлять
try/catch, превращающий исключение в GREEN.

### Сохранение matrix и precedence

Одна настройка `boundaries/dependencies` содержит existing project policies,
затем helper, затем только необходимые узкие stricter restrictions. Вторая
flat-config запись того же rule заменяет options, а не дополняет их.
Initial deny helper перекрывает все предыдущие store allowances. Поэтому
перед подключением инвентаризируются и allow, и намеренные deny/freeze;
нужные разрешения представляются roles/entrypoints, более строгий запрет
проверяется после helper. Широкого финального allow и per-file disable нет.

### Документация и внешний consumer

Shell и feature получают собственный локальный reference `references/store-boundaries.md`
и короткую ссылку из SKILL.md: каждый plugin обязан быть самодостаточным после
установки без source соседнего plugin. Полные config blocks содержат путь файла;
роль каждого entrypoint поясняется, публичный barrel не расширяется ради примера.
Примеры синтетические; private/product files не копируются.

Один новый `fixtures/store-boundaries/` — opt-in consumer с README и отдельными
проверками на настоящем ESLint, а не snapshots возвращённых policy objects.
Он повторяет maintained upstream setup и не становится обязательным root check
с сетевой установкой пакетов. Существующие fixtures и поведения не меняются.
Список файлов обоих plugins в distribution checker обновляется при apply;
проверяются packaged trees и локальные references, не только workspace files.

Behavior cases: все строки таблицы; alias и relative imports; type-only,
inline-type и mixed; overlap component/reducer selectors; отсутствие роли/target;
старое разрешение, потерянное без mapping; более строгий проектный deny;
сохранённый non-store layer/public API deny; store → e2e; unknown/ignored/unresolved
не засчитываются как ожидаемый boundary reject. Отдельно проверяются base export
и Svelte re-export без двойной регистрации plugin.

## Risks / Trade-offs

- Слишком широкий source/target glob → негативные cases и review итоговой классификации.
- Замена rule options теряет matrix → fixture проверяет прежние allow/deny после подключения.
- Пример запрещает допустимый bootstrap или разрешает приватный → roles inventory,
  явные entrypoints, позитивные и негативные проверки каждой роли.
- Утверждение «линтер гарантирует один store» → явное ограничение по paths/import kind;
  identity/context lifecycle остаются проверками существующего shell.
- Дрейф docs и consumer → сверка полных config blocks и независимое review.

## Migration Plan

План доставлен [PR #139](https://github.com/antonsmolko/gost-spec/pull/139)
в main `47eb99e444e7a709b2eaa1983aa557074e7bd7f0`. Реализация выполняется
отдельным PR по #132: RED expectations → recipe/consumer → GREEN.
Реализация меняет только описанный opt-in результат. Rollback — revert этого
implementation PR. Версии/теги/каталоги, sync/archive и применение к asc-admin
не выполняются автоматически; выпуск остаётся в #134.

## Review ledger

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| [#132](https://github.com/antonsmolko/gost-spec/issues/132) | Требуется opt-in рецепт доступа к одному store | Shell/feature, отдельный consumer | Implemented, 4/4; delivery review отдельно | [Implementation evidence](#implementation-evidence), [evaluations](#independent-skill-evaluations) и [final review](#implementation-review) |
| Независимое review Lovelace — private input, not a public basis; публичные критерии: [#132](https://github.com/antonsmolko/gost-spec/issues/132) | Проверка полного planning результата | Change, handoff/readiness, bodies #131/#132/#134 | No findings | Отдельный агент без авторской переписки сверил contracts с обоими npm tarballs, helper/source tests, main specs и активными дельтами #130/#131; strict 17/17 и 81 ссылка/якорь проверены независимо |

## GitHub issue edits

Planning update #132: baseline config 0.5.0/config-svelte 0.4.0 заменяется
проверяемыми 0.6.0/0.6.0; peer boundaries 7.0.0 сохраняется. Убрано утверждение,
что полный profile из gost-kit #85 ещё недоступен: его миграция вне scope.
Критерии доступа, совместимости матрицы и opt-in характер сохраняются.
#134 получает delivery #131/main f296970 и planning checkpoint #132;
в #131 planning checkpoint явно исторический, implementation checkpoint отмечен
доставленным, ссылки на mutable carrier заменяются проверенным delivery SHA.
Критерии выпуска и отдельное release approval не меняются. Body/comments #131,
#132 и #134 прочитаны; публичные ссылки плана добавляются после создания PR.

После создания [PR #139](https://github.com/antonsmolko/gost-spec/pull/139)
ссылки на него и canonical design добавлены в #132/#134. В review round 1
их bodies/comments сверены повторно: критерии, зависимости и 0/4 прежние,
новых GitHub issue edits не требуется.

## Planning verification

Исторический checkpoint planning PR #139 до apply; актуальная реализация ниже.

Baseline main f296970 и итоговое planning дерево: npm run check — 129/129;
openspec validate --all --strict — 17/17; семь Markdown, 81 локальная ссылка/якорь,
0 ошибок; git diff --check чисто. Это existing suite и проверка документов,
не evidence ещё не созданного opt-in consumer. Полный diff проверен отдельно
от runtime tests; unchanged docs/specs, активные дельты #130/#131 и issue bodies
сверены на конфликты. Подтверждены delivery SHA и зависимости; старые main spec
compatibility requirements ожидают отдельного sync, этот change их не переписывает.
Оба npm tarballs получены через registry: config 53 файла, config-svelte 13 файлов;
package metadata и declaration exports проверены без workspace imports.
Независимый агент завершил review без actionable findings; root suite он повторно
не запускал. После review добавлены только эта evidence и строка ledger.

## PR 139 review round 1

Прочитаны все inline comments с пагинацией (два треда), все summary reviews
(один), PR-level comments (нет), текущие bodies/comments #132/#134 и полный
PR diff. Источник итогов — [публичное review](https://github.com/antonsmolko/gost-spec/pull/139#pullrequestreview-6227797817).
Предыдущее независимое planning review сохраняется; его вывод не заменяется
новым утверждением о выполненной реализации.

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| [R1](https://github.com/antonsmolko/gost-spec/pull/139#discussion_r4830549535) | S16 не ведёт на открытый planning PR | readiness, #132/#134 checkpoint | Fixed | В строке S16 добавлена ссылка PR #139 и статус «на review»; 0/4 и baseline сохранены, live issues уже содержат ссылку |
| [R2](https://github.com/antonsmolko/gost-spec/pull/139#discussion_r4830549555) | Текущая работа в handoff не ведёт на PR | handoff | Fixed | Рядом с proposal добавлена ссылка PR #139 и статус «на review»; scope и критерии прежние |
| [Summary](https://github.com/antonsmolko/gost-spec/pull/139#pullrequestreview-6227797817) | Две навигационные находки, без blocking findings | Полный planning результат | Addressed by R1/R2 | Контракты и gates не менялись; повторное независимое review не требуется для link-only правок по AGENTS.md Review handling 6 |

Проверки раунда: root check 129/129, strict 17/17; семь Markdown, 81 локальная
ссылка/якорь, 0 ошибок; git diff --check. Отдельно проверены полный PR diff,
релевантные неизменённые specs/recipes и issue bodies: конфликтов с 0/4,
opt-in характером, зависимостями и отдельным выпуском нет. Изменены только
ссылки/статус навигации и ledger; runtime-проверки consumer не заявляются.

## Implementation evidence

Работа ведётся от main `47eb99e` после merge PR #139, ветка
`feature/gost-spec-132-store-boundaries-implementation`. Один результат —
проверяемый opt-in рецепт, без миграции приложений или выпуска plugins.

- Добавлен `fixtures/store-boundaries/` с package/lock, настоящим shell/context
  как import targets и самостоятельной конфигурацией boundaries. Это lint consumer,
  не новое приложение и не новая реализация стора. Пакеты установлены из npm.
- Первый RED: 17 pass / 22 fail без helper, resolver и позитивные imports уже
  работают. GREEN после библиотечного helper — 39/39. Для macOS временная папка
  нормализуется realpath; unknown diagnostic никогда не засчитывается как
  ожидаемый boundary reject. Ошибочная первоначальная resolver проба не считается RED.
- Второй RED: 48 pass / 1 fail на намеренном project freeze; узкий финальный deny
  сохраняет его после helper — 49/49. Проверены все роли, missing roles/targets,
  overlap, alias/relative, inline-type/mixed, прежняя matrix и source → e2e.
- С полными reference/config/tsconfig parity и artifact identity — 52/52 для
  каждого из двух самостоятельных references; TypeScript consumer проходит.
  Отдельная чистая внешняя копия после `npm ci --ignore-scripts` — tsc и 52/52;
  повтор 52/52 не меняет SHA-256 21 source/config/lock/reference файла.
- Distribution checker сначала RED на двух unexpected references, после
  обновления file lists GREEN. Root check — 129/129, strict — 17/17.
  Root dependencies, пять npm packages, manifests/catalogs/versions/changelogs
  и существующие runtime fixtures сохранены; native install/release не заявляется.
- Skills прямо сообщают отсутствие optional lint evidence при missing toolchain,
  не объявляя исправный shell incomplete. Независимые evaluations и final
  whole-result review завершены ниже; реализация 4/4, доставка через PR отдельно.

## Independent skill evaluations

Отдельный агент Ohm без авторской переписки выполнил применение shell/feature
recipe на disposable synthetic consumer. Локальные отчёты
`/tmp/gost-skill-eval-5lbccgqr/evidence/evaluation.json` и hash manifests —
private input, not a public basis; публичный actionable scope —
[#132](https://github.com/antonsmolko/gost-spec/issues/132), воспроизводимые
checks находятся в committed fixture. Source inputs сохранены без изменений.

- Node 26.11.1 / npm 11.20.0, чистое `npm ci --ignore-scripts`; actual common
  0.8.0 / svelte 0.3.4 / config и config-svelte 0.6.0 / boundaries 7.0.0.
- В CREATE target опубликованный helper отключён: behavior suite RED
  26 pass / 23 fail. При восстановлении helper по skill сохраняются project
  matrix и strict freeze, tsc и полный suite GREEN 52/52.
- Повтор shell и применение feature: каждый 52/52, SHA-256 всех 21 файлов
  source/config/lock/reference неизменны, 0 добавлений/удалений. Регистрация
  plugin и dependencies rule остаются одиночными, store/provider не добавляются.
- MISSING target не имеет ESLint/boundaries/config, установка и изменение
  линтера явно запрещены. Результат — optional verification NOT RUN; весь
  shell не объявлен incomplete. Существующий tsc проходит, 17 файлов вместе
  с source/package/lock неизменны. Runtime closure target подготовлен из npm
  cache до фиксации baseline после registry ECONNRESET, не установлен скрыто
  при выполнении запрета пользователя.

Это реальные отдельные actor runs на синтетических inputs; они не являются
native marketplace installation, browser lifecycle или доказательством identity
store во время исполнения. Сравнение LLM с/без skill до его написания не
выполнялось и не заявляется. Quick_validate обоих SKILL.md проходит в отдельном
venv с PyYAML 6.0.3; системный Python без yaml не запускал validator.

## Implementation review

Отдельный агент Heisenberg без авторской переписки проверил полный результат
`47eb99e..24522b7` (29 файлов; lock по metadata), unchanged docs/specs,
дельты #130/#131 и критерии #132/#134. No actionable findings; reviewer-confirmed
closures planning PR #139 сохраняются. Review и evaluation outputs — private
input, not a public basis; публичные критерии — [#132](https://github.com/antonsmolko/gost-spec/issues/132),
проверяемый код и команды — `fixtures/store-boundaries/` и оба references.

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| Независимое implementation review Heisenberg — private input, not a public basis; scope [#132](https://github.com/antonsmolko/gost-spec/issues/132) | Проверка полного результата и контрактов | 29 файлов, неизменённые specs/docs, #132/#134 | No findings | Чистый external npm ci/tsc, 52/52 на каждом reference, 10/10 дополнительных независимых import/role probes; tarballs/installed bytes, peers/integrity и самостоятельные plugin trees сверены |
| Независимая skill evaluation Ohm — private input, not a public basis; scope [#132](https://github.com/antonsmolko/gost-spec/issues/132) | Применение, повтор и отсутствие линтера | Shell/feature recipes, synthetic targets | Passed | CREATE RED 26/23 → GREEN52, оба repeat52 без изменения 21 файла; MISSING NOT RUN, 17 файлов неизменны; ограничения в разделе evaluations |

Документная проверка во время review отдельно от runtime: девять Markdown, 88 локальных
ссылок/якорей, 0 ошибок; полный diff и relevant unchanged representations
проверены на конфликт с критериями/зависимостями и отдельным выпуском.
Root 129/129 и strict 17/17 выполнены автором; reviewer их повторно не запускал.
Финальные правки после review — только evidence/completion checkpoints,
без изменения contracts, gates или кода. Эти wording-only правки не требуют
повторного независимого review по AGENTS.md Review handling 6.

После completion metadata автор повторил root 129/129 и strict 17/17;
итоговые девять Markdown содержат 90 локальных ссылок/якорей, все проходят.
OpenSpec apply сообщает all_done, 4/4; git diff --check чисто.

Implementation checkpoint обновляет #132/#134: план #139 доставлен main `47eb99e`,
реализация 4/4 на review в [PR #140](https://github.com/antonsmolko/gost-spec/pull/140).
Criteria/dependencies неизменны,
source skills не выпущены; версии, native installation и release approval
остаются в #134. Issue #132 закрывается только после доставки implementation PR.

## PR 140 review round 1

Прочитаны все inline comments с пагинацией (три треда), все три summary reviews
(body пустые), [PR-level итог независимой проверки](https://github.com/antonsmolko/gost-spec/pull/140#issuecomment-7495273658),
актуальные bodies/comments #132/#134 (комментариев нет), полный PR diff и прежний
ledger. Подтверждённые closures PR #139 и прежние runtime результаты сохраняются.

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| [R1](https://github.com/antonsmolko/gost-spec/pull/140#discussion_r4831599231) | Manifest lookup зависит от глубины export entry | fixture checks/recipe.test.mjs | Fixed | Прямые зависимости этого npm consumer читаются из node_modules/name/package.json; дополнительно проверяется metadata.name. Нового package resolver или runtime API нет; actual version/registry/lock checks сохранены |
| [R2](https://github.com/antonsmolko/gost-spec/pull/140#discussion_r4831599624) | Strict policy входит в итоговый array дважды | fixture config, оба standalone references | Fixed | Удалён ранний spread из projectPolicies во всех трёх listings; единственный strict spread остаётся после helper. Все 49 behavioral cases и полная parity проходят |
| [R3](https://github.com/antonsmolko/gost-spec/pull/140#discussion_r4831599902) | Пропущен пробел перед SHA, сжатые слова в issue checkpoint | design, #132/#134 bodies | Fixed | main `47eb99e` оформлен раздельно; в GitHub checkpoint исправлены также слитые обозначения counts/versions, без изменения критериев или статусов |
| [Summary](https://github.com/antonsmolko/gost-spec/pull/140#issuecomment-7495273658) | Три неблокирующие находки и independently reproduced checks | Полный implementation результат | Addressed by R1–R3 | Публичный reviewer воспроизвёл root129/strict17, external52 на каждом reference и настоящий RED; все три замечания исправлены без изменения contracts/gates |

Manifest lookup ограничен заявленным npm fixture с четырьмя direct dependencies,
не предлагается как универсальный package manager abstraction. Правка конфигурации
удаляет избыточную политику, не меняет порядок действующих ограничений; существующий
freeze case и before/after-helper precedence cases остаются GREEN. Production runtime,
spec requirements, версии и release gates прежние; новых задач/outcomes нет.

### GitHub issue edits for review round 1

В #132 исправлены `main47eb99e`, `repeat52`, `и21file`, `и10`, `GREEN52`,
`неизменностью17файлов`, слитые root/strict/skill counters и runtime версии.
В #134 аналогично исправлен `main47eb99e`. Только typography: criteria/dependencies,
4/4, ссылки на delivery PR и отдельное release approval сохранены.

Исторические RED counts не переопределяются: 17/22 относится к набору 39 cases,
48/1 — к внедрению freeze, actor 26/23 — к 49 behavior cases. Публичный reviewer
проверял весь suite 52 и получил 28/24, включая RED parity при отключении helper
только в config. Это разные наборы/стадии, а не разные результаты одной команды.

Проверки раунда: 52/52 на каждом reference, tsc, root 129/129, strict 17/17,
девять Markdown / 90 локальных ссылок и якорей / 0 ошибок; diff-check чистый.
Независимый агент Newton без авторской переписки проверил весь итоговый diff
от main `47eb99e`, unchanged docs/specs и критерии issues; no actionable findings.
Он повторил перечисленные проверки на существующей npm installation; свежую
установку/tarballs, actor evaluations и исторические RED повторно не проверял.
Review output — private input, not a public basis; публичные основания — R1–R3
и PR-level summary выше. После review добавлена только эта evidence.
