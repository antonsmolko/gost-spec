# Statement spacing в примерах

## Context

Scope — [#133](https://github.com/antonsmolko/gost-spec/issues/133). Prerequisites
#130/#131/#132 доставлены; последняя — [PR #140](https://github.com/antonsmolko/gost-spec/pull/140),
main `30af496cb3276a9a7e6de1182b1cf5df1c591c9d`. Runtime baseline существующих
recipes common 0.8.0 / svelte 0.3.4 не обновляется. Выпуск остаётся в #134.

09.12.2026 npm registry и установленные artifacts подтверждают config/config-svelte
0.6.0. Их RULES/CHANGELOG описывают один `@stylistic/padding-line-between-statements`,
включая Svelte adapter верхнего уровня; [gost-kit #82](https://github.com/antonsmolko/gost-kit/issues/82)
закрыта. Проверенная публичная основа —
[GOST spacing policy](https://github.com/antonsmolko/gost-kit/blob/2b1023d7ca0294afee60a180376d2cf27da954a3/packages/eslint-config-svelte/RULES.md#shared-statement-spacing-79)
и [Node.js API с maintained autofix example](https://eslint.org/docs/latest/integrate/nodejs-api#eslint-class).
Context7 lookup недоступен (fetch failed); использованы первичные docs и npm artifacts.

Предварительная read-only inventory всех SKILL/references, не оценка нарушений:

| Skill | Markdown | TS | JS | Svelte |
| --- | --- | --- | --- | --- |
| functional-core | 3 | 19 | 0 | 0 |
| svelte-shell | 4 | 12 | 1 | 4 |
| feature | 4 | 55 | 1 | 5 |
| view-presenter | 2 | 3 | 0 | 3 |

Всего 103 script blocks. JSON/HTML/text/shell blocks не получают statement fixes.
File paths задаются и комментариями, и Markdown headings: поиск одного вида
маркера не считается полным покрытием. Внутренние планы/архивы не являются
источником актуальных consumer examples и не форматируются этим change.

## Goals / Non-Goals

Цель — только согласованное оформление примеров и fixture counterparts.
Не меняются AST-содержание, значения строк/шаблонов, порядок statements/imports,
типы, comments/directives и presenter purity. Не вводятся правила полей объектов,
форматирование markup, root lint gate, новая runtime совместимость или релиз.

## Decisions

Для review выбран существующий ESLint autofix из опубликованных configs.
Альтернативы: ручное форматирование не доказывает соответствие; новый formatter
дублирует библиотечную политику. Полный autofix всех правил менял бы больше,
чем требует #133, поэтому он не применяется. Выбор механизма — предложение
этого плана, не утверждение об отдельном одобрении владельца.

В disposable consumer загружаются `createConfig`/`createSvelteConfig` с реальной
регистрацией plugins и parser из пакетов. Публичный ESLint `ruleFilter` ограничивает
запуск только указанным spacing rule, `fix` — только его исправлениями; options
правила не копируются и локально не переопределяются. Так не исправляются чужие
layout/semantic rules и не требуется внедрять полный линт в gost-spec.

Входы — текущие 13 Markdown, их blocks с исходными file/line/language и связанные
fixtures: functional-core-feature-development, modular-feature, view-presenter,
store-boundaries; shell foundation/probe восстанавливается по существующему recipe.
Регистрируется полный перечень block→file/fragment и validation status. У полного
listing проверяется весь файл; standalone fragment — как отдельный syntactically
valid input. Неполный fragment не дополняется выдуманным production code: он
проверяется через соответствующий полный пример либо отдельно отмечается как
manual/not independently lintable с причиной. Ничего не исключается молча.

Материализация и проверки идут во внешней копии с parser/tsconfig, подходящими
языку и выбранным packages. Parse errors, ignored files, отсутствующая type/parser
основа, exceptions и неполное покрытие не являются GREEN. Перенос правок обратно
разрешён только после проверки, что изменились разделительные пустые строки;
строки/templates/comments/markup остаются byte-equivalent. Простого удаления
всего whitespace для сравнения недостаточно: оно скрыло бы изменение строк.
Связь disable-next-line и других directives со statement также сохраняется:
неизменный текст комментария сам по себе этого не доказывает. Если библиотечный
fix нарушает это условие, зависимая часть не объявляется GREEN и не заменяется
самописным formatter под видом этой задачи.

Успех — spacing diagnostics отсутствуют на проверяемых inputs, повторный fix
byte-identical, сохранены comments/directives и source↔reference parity, прежние
типы/behavior checks проходят. Исторический missing-feature probe FC остаётся
intentionally RED и не превращается в успех. Другие lint diagnostics не объявляются
исправленными или новым обязательным gate. Отсутствие registry/tooling оставляет
зависимую проверку incomplete с точной причиной.

Все helpers для инвентаризации/материализации — лишь disposable evaluation glue
поверх существующего `marked` и публичного ESLint API, не новый formatter/processor
или root infrastructure. В commit входят затронутые примеры и воспроизводимые
команды/evidence; existing fixture manifests/locks не получают lint dependencies
автоматически. Полные blocks обоих store-boundaries references сохраняют parity.

## Verification / Migration

После одобрения плана отдельный implementation PR по #133. Проверяются:
RED на реальных нарушениях → библиотечный fix → GREEN, второй fix без изменений;
Svelte instance/module scripts и function bodies, TS/JS, соседние variable groups,
comments/directives и CRLF. При отсутствии нарушений это фиксируется честно,
искусственная правка примера ради RED не создаётся. Тестируется реальный rule
на отдельном synthetic negative input, без заявления, что это исходный дефект.

Применимые existing suites: root check; FC API/effects и восстановленный reducer
recipe; modular-feature type/unit/integration/browser/build и parity; presenter
type/unit/browser/build без новых FC dependencies; store-boundaries type/behavior
и обе reference parity; shell foundation/probe, если затронуты их blocks.
Unchanged suites не считаются запущенными по инерции: evidence явно отделяет их
от повторно выполненных проверок. Дополнительно — OpenSpec strict, links/anchors,
полный diff/unchanged contracts/issue bodies и независимое review результата.

Runtime/spec contracts не меняются, delta specs не создаются (`skip_specs: true`).
Rollback — revert implementation PR. Версии/manifests/catalogs/changelogs,
sync/archive и native release — отдельно, #134 сохраняет release approval gate.

## Review ledger

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| [#133](https://github.com/antonsmolko/gost-spec/issues/133) | Оформление examples должно соответствовать published spacing | Четыре skills и fixture counterparts | Planned, 0/3 | Inventory выше и tasks; autofix ещё не применялся |
| Независимое planning review Aquinas — private input, not a public basis; публичный scope [#133](https://github.com/antonsmolko/gost-spec/issues/133) | Проверка полного плана, границ и representations | Change, handoff/readiness, bodies #132/#133/#134 | No findings | Подтверждены inventory, public API, scope/skip_specs, неизменённые specs и дельты #130/#131/#132; strict 18/18 и 84 локальные ссылки проверены независимо |

## GitHub issue edits

#133: baseline config 0.5.0/config-svelte 0.4.0 актуализируется до 0.6.0/0.6.0;
вместо открытого ограничения #82 проверяется уже поддержанный верхний уровень
instance/module scripts. Scope, сохранение семантики и opt-in характер прежние.
#134: #132 отмечается доставленной PR #140, main `30af496`; #133 — planning 0/3.
Критерии выпуска, независимые версии и отдельное разрешение публикации сохраняются.
В body #132 delivery checkpoint также отмечен завершённым на main `30af496`,
без изменения прежних критериев и evidence. Bodies/comments трёх issues прочитаны;
обновления опубликованы через body-file с сохранением остального содержания.
После создания [PR #141](https://github.com/antonsmolko/gost-spec/pull/141)
ссылки на него добавлены в handoff/readiness и checkpoints #133/#134;
status остаётся planning review, реализация 0/3.

## Planning verification

Node 26.11.1: root check 129/129; OpenSpec all strict 18/18; пять Markdown,
84 локальные ссылки/якоря, 0 ошибок; git diff --check чисто. Полный final diff
прочитан отдельно от runtime tests; unchanged contracts/recipes и bodies issues
сверены на конфликты. Нормативные packages, source skills/fixtures, версии и
каталоги не изменены. Это проверка плана, не evidence ещё не выполненного fix.

Отдельный reviewer без авторской переписки подтвердил полный planning результат,
inventory и supported API; no actionable findings. Root suite он повторно не
запускал; повторная проверка live issue bodies у него завершилась TLS timeout,
поэтому он проверил proposed bodies, а публикация подтверждена авторскими
успешными gh issue edit. Autofix/runtime/browser suites этим review не заявляются.
После review добавлены только эта evidence и строка ledger; реализация 0/3.

## PR 141 review round 1

Прочитаны все inline comments с пагинацией (нет), summary reviews (нет),
[PR-level independent review](https://github.com/antonsmolko/gost-spec/pull/141#issuecomment-7562790616),
актуальные bodies/comments #133/#134 и прежний ledger. Публичный reviewer
подтвердил план без blocking findings, задачи 0/3, inventory, scope, API,
strict 18/18 и 84 локальные ссылки/якоря; прежние closures сохраняются.

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| [Summary](https://github.com/antonsmolko/gost-spec/pull/141#issuecomment-7562790616) | Проверка полного planning результата без замечаний | Полный PR, #133/#134 | Reviewed, no findings | Критерии, gates и plan tasks прежние; на summary дан ответ со ссылкой на этот ledger |
| [Optional observation](https://github.com/antonsmolko/gost-spec/pull/141#issuecomment-7562790616) | Canonical pin в #133 ведёт на ранний planning snapshot fa23c8a | Body #133 | Reviewer-declined observation preserved; optional link cleanup | Не переоткрыто как finding: указатель обновлён на 5115bba, содержащий PR #141 checkpoint и исправленное написание strict 18/18 |

### GitHub issue edit

В #133 изменён только canonical planning pin fa23c8a → 5115bba. Критерии,
содержание checkpoint, 0/3, зависимости и release approval прежние. Body #134
сверено без изменений. Это link/wording-only round без изменения contracts/gates;
повторное независимое review не требуется по AGENTS.md Review handling 6.

Проверки раунда: root 129/129, strict 18/18, пять Markdown / 84 локальные
ссылки и якоря / 0 ошибок; diff-check чисто. Полный PR diff сверён с прежним
planning snapshot и link-only изменением; неизменённые contracts/recipes и issue
criteria не конфликтуют. Autofix не запускался, implementation остаётся 0/3.
