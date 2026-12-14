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

План доставлен [PR #141](https://github.com/antonsmolko/gost-spec/pull/141) в main
`741bea176861ec1703ba7d58e6a8bcc4b8bdfa97`; реализация оформлена [implementation PR #142](https://github.com/antonsmolko/gost-spec/pull/142) по issue #133. Проверяются:
RED на реальных нарушениях → библиотечный fix → GREEN, второй fix без изменений;
Svelte instance/module scripts и function bodies, TS/JS, соседние variable groups,
comments/directives и CRLF. Текущий corpus — LF; по решению владельца три
synthetic TS/JS CRLF failures фиксируются отдельно в gost-kit #93
([согласованное исключение](#owner-approved-crlf-follow-up)), не считаются GREEN.
При отсутствии нарушений это фиксируется честно,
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
| [#133](https://github.com/antonsmolko/gost-spec/issues/133) | Оформление examples должно соответствовать published spacing | Четыре skills и fixture counterparts | Implementation 3/3; independent review complete | [Полный inventory](inventory.md), [воспроизведение](verification.md) и implementation evidence ниже |
| Независимое planning review Aquinas — private input, not a public basis; публичный scope [#133](https://github.com/antonsmolko/gost-spec/issues/133) | Проверка полного плана, границ и representations | Change, handoff/readiness, bodies #132/#133/#134 | No findings | Подтверждены inventory, public API, scope/skip_specs, неизменённые specs и дельты #130/#131/#132; strict 18/18 и 84 локальные ссылки проверены независимо |

## Planning GitHub issue edits (historical)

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

Исторический planning checkpoint до apply. Текущий результат описан ниже.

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

## Implementation evidence

Одноразовый audit на реальных npm config/config-svelte 0.6.0 и ESLint 10.14.0:
103/103 script blocks parse/lint, manual exclusions 0. После merge #145 RED — 545 spacing diagnostics
в 62 blocks. Library-only fix изменил шесть references и 47 fixture files;
после fix и повторного запуска — 0 diagnostics / 0 changes. Сопоставлены 76
fixture counterparts; [inventory](inventory.md) содержит baseline file/line,
язык, declared path, diagnostics и mapping каждого блока.

Для code в одной строке библиотечный fix может добавить line breaks между
statements; это не семантический rewrite. Проверены AST shape и raw tokens,
literals, comments/directives association и неизменный Svelte markup. Сравнение
всех 103 blocks и 76 counterparts с base `38736e8` проходит; non-script Markdown
и fences не изменены. Guard также отвергает изменение blank line внутри template
literal и изменение return/ASI. Первое текстовое сопоставление пропустило четыре
изменяемых counterparts; existing parity выявила это, AST mapping уточнён,
исправлены сами source files. Parity-тесты не ослаблялись и не переписывались
семантически. Mapping покрывает и path comments, и Markdown file headings.

## Owner-approved CRLF follow-up

Synthetic matrix содержит 8 cases: LF TS/JS, function declarations, variable
groups, Svelte instance/module/function scopes, comments/directives, multiline
literal и CRLF варианты. Пять cases сохраняют endings; три base TS/JS CRLF cases
вставляют LF и остаются известными failures. Svelte CRLF проходит.

Владелец ответил «Завершить #133 для LF, CRLF — отдельная задача gost-kit»
(private input, not a public basis). Публичные actionable sources:
[carrier checkpoint](https://github.com/antonsmolko/gost-spec/issues/133#issuecomment-7563705625)
и [gost-kit #93](https://github.com/antonsmolko/gost-kit/issues/93).
Все 103 исходных блока и 76 counterparts — LF; их обязательные preservation
checks не отключены. По умолчанию disposable audit сообщает CRLF failure;
только явный флаг --allow-known-crlf признаёт согласованный follow-up и не
обозначает эти три cases GREEN. Corpus checks продолжают запрещать повреждение
CRLF, если такой input появится. Библиотечная реализация не включена в carrier.

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| [CRLF checkpoint](https://github.com/antonsmolko/gost-spec/issues/133#issuecomment-7563705625) и [#93](https://github.com/antonsmolko/gost-kit/issues/93) | Base TS/JS spacing fix смешивает CRLF/LF | Library config; synthetic matrix | Agreed deferred: owner requested separate gost-kit issue | Owner reply — private input, not a public basis; current corpus LF, three synthetic failures explicitly retained in audit report; Svelte CRLF passes |

Carrier #133, prefix [gost-spec-133] сохраняется. Отдельный owner-requested
follow-up оформлен #93 и записан в carrier, added issue и [implementation PR #142](https://github.com/antonsmolko/gost-spec/pull/142); он не меняет closure carrier, не разрешает release и не добавляет library
code в этот outcome. Статус согласованного исключения относится только к known
synthetic CRLF case; текущие LF source formatting/semantics checks обязательны.

## Verification results

Внешние копии используют реальные registry artifacts, без workspace runtime
imports. Node 26.11.1 / npm 11.20.0 / TS 5.9.3 / Svelte 5.57.2.

| Consumer | Выполнено |
| --- | --- |
| modular-feature | Typecheck, unit 32/32, integration/parity 35/35, build, Chromium 5/5 |
| view-presenter | Typecheck, unit 11/11, build, Chromium 2/2; новых FC dependencies нет |
| store-boundaries | Typecheck, 52/52 на каждом standalone reference |
| FC fixture | Typecheck, API 34/34, effects 3/3; missing-feature probe intentionally RED |
| FC complete recipe | 12 модулей восстановлены из reference, compile и 15/15 reducer tests |
| Shell empty connection | Type/build, Chromium 1/1 |
| Shell full probe | Type/build, Chromium 8/8, включая legacy |
| Shell effects extension | Четыре модуля, type/build, Chromium 2/2, включая legacy |

FC/shell проверены отдельным verification agent Lovelace без правок repository;
35 source inputs/legacy bytes и exact reconstructed-code parity сохранены.
Его локальные logs `/tmp/gost-spec-133-sidecar/RESULTS.md` — private input,
not a public basis; публичный scope — #133, код/команды взяты из committed
references и fixtures. Chromium 156.0.8078.4, Playwright 1.64.1.

Root check 129/129 и OpenSpec strict 18/18 пройдены автором. Полные recipe/
fixture checks выполнялись повторно на изменённых inputs, не присвоены из
истории. Svelte autofixer CLI 0.1.31: 11/12 excerpts без issues/suggestions,
один excerpt (block 78, `src/App.svelte`) не получил CLI result после повторного timeout;
он включён в успешные local type/build/browser checks modular-feature и
103-block AST preservation audit. CLI timeout не объявляется GREEN.

Final whole-result independent review выполнен; две неточности документации
исправлены. Links/representations сверены отдельно от runtime checks;
delivery checkpoint: [implementation PR #142](https://github.com/antonsmolko/gost-spec/pull/142) открыт для owner review. [Воспроизводимый snapshot](verification.md)
остаётся внутренней документацией change, не новым formatter/CLI/runtime API.

## Implementation GitHub issue edits

- #133: planning checkpoint заменён delivery main741bea и implementation3/3;
  критерий CRLF уточнён по решению владельца: текущий LF corpus завершается,
  три synthetic failures не объявляются GREEN, библиотечный fix вынесен #93.
- #134: checkpoint #133 обновлён; release approval и независимые версии
  остаются отдельным gate, CRLF follow-up не расширяет scope carrier.
- gost-kit #93 создан по owner-requested addition; carrier #133 и prefix
  [gost-spec-133] сохранены, library implementation выполняется отдельно.
- Public basis: [owner decision checkpoint](https://github.com/antonsmolko/gost-spec/issues/133#issuecomment-7563705625)
  и [library issue](https://github.com/antonsmolko/gost-kit/issues/93).

## Implementation independent review

Goodall получил полный результат без авторской переписки: весь diff от741bea,
proposal/design/tasks/inventory/verification, unchanged contracts и public issues.
Report `/tmp/gost-spec-133-independent-review.md` — private input, not a public
basis; actionable sources — [#133](https://github.com/antonsmolko/gost-spec/issues/133)
и [gost-kit #93](https://github.com/antonsmolko/gost-kit/issues/93).

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| Independent R1 — private input, not a public basis; [#133](https://github.com/antonsmolko/gost-spec/issues/133), [#93](https://github.com/antonsmolko/gost-kit/issues/93) | Carrier issue ошибочно названа implementation PR #133 | Design, body gost-kit #93 | Fixed | Указано «implementation PR по issue #133»; реальная PR-ссылка #142 добавлена |
| Independent R2 — private input, not a public basis; [#133](https://github.com/antonsmolko/gost-spec/issues/133) | CLI timeout приписан CreateUserPage вместо block78 src/App.svelte | Design, PR description | Fixed | Исторический report с id78 сопоставлен inventory; исходный timeout сохранён, повторная reviewer-проверка App отдельно успешна |

Reviewer независимо извлёк documented runner: RED exit1/541diagnostics/62blocks/
76counterparts/47changedfixtures и GREEN exit0/103blocks/76counterparts/0changes.
Все 103 inventory rows и 47 изменённых fixture paths сверены; source diff прочитан,
AST/tokens/literals/comments/directives/markup сохранены. Shared library API
подтверждён официальным ESLint Node.js API. Новых implementation findings нет.

Независимая проверка links: 13 Markdown, 357 извлечённых ссылок, 99 локальных
file/anchor links без ошибок. Автор дополнительно проверил все 103 GitHub baseline
source links по Git objects и номерам строк. Packages/manifests/locks/catalogs/
versions/specs не меняются; root suite проверяет packed artifacts/external consumer.
Native installation и release не заявляются: они остаются #134.

Ограничения review: full runtime/browser/root suites проверены по текущим logs,
не перезапускались reviewer; live comments #132 недоступны из-за TLS timeout.
Live #133/#134/#93 bodies/comments, PR141 body/comments/inline/reviews прочитаны.
Прежние closures planning review сохранены. Reviewer отдельно повторил Svelte
CLI на текущем src/App.svelte: issues/suggestions пусты, exit0; это не переписывает
исторический timeout. Открытых findings нет.

Дополнительный GitHub edit: в #93 исправлены counterpart count76 и ошибочная
метка implementation PR #133; фактическая ссылка на [implementation PR #142](https://github.com/antonsmolko/gost-spec/pull/142) добавлена
при delivery. #133/#134 обновлены: checkpoint3/3, PR142. Актуальный ledger находится в этом файле в head PR #142.

## PR 142 review

Прочитаны все три reviews, две ветки и комментарии PR #142, #133 и #134.
После #145 за основу взят main 38736e8. Повторно применено только опубликованное
правило к четырём исходным skills. Пятый plugin logging не входит в #133.
Источник, строка и счётчик каждого блока приведены в [inventory](inventory.md).

### Guard and delivery

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| [1](https://github.com/antonsmolko/gost-spec/pull/142#pullrequestreview-6268841835) | Односторонняя проверка LF | verification.md | Fixed | Новый negative дал Missing expected exception на старом guard. Для LF запрещён CR и сравниваются все байты кроме LF. Отдельно проверены подмена LF на CRLF и изменение отступа |
| [2](https://github.com/antonsmolko/gost-spec/pull/142#pullrequestreview-6268841835) | Pin предшествует ссылке на PR | #133, design | Fixed | Ссылка issue указывает на ledger с delivery и этим review. Ссылка PR #142 присутствует в Verification |
| [3](https://github.com/antonsmolko/gost-spec/pull/142#pullrequestreview-6268841835) | Риск чужого common в FC | verification.md | Fixed | Явная установка 0.8.0 вне checkout и команды consumer |

### Indentation

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| [Listing](https://github.com/antonsmolko/gost-spec/pull/142#discussion_r4863293429) | Продолжения if и await начинаются с одного пробела | users-example.md | Documented | Правило добавляет LF между statements, оставляя исходный пробел. Оно не форматирует отступы. Ручная правка нарушила бы требование library-only и новую проверку неизменности остальных байтов |
| [Fixture](https://github.com/antonsmolko/gost-spec/pull/142#discussion_r4863310328) | Тот же отступ в counterpart | navigation.test.ts | Documented | Сохранён идентичный результат library fix в обоих файлах, проверяется parity. Это ограничение оформления, gost-kit #93 касается только CRLF |

### Repeat verification on 38736e8

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| review142final — private input, not a public basis, [#133](https://github.com/antonsmolko/gost-spec/issues/133) | Synthetic LF и Svelte CRLF требуют обязательной проверки | verification.md | Fixed | Проверка LF включена и для synthetic, Svelte CRLF не входит в исключение. Проверка выхода LF учитывает CR |

Независимый reviewer без переписки автора сверил все 53 source files с
38736e8, все 103 anchors и mapping. После обновления main было 545 диагностик
в 62 блоках. Повторный запуск дал 0, прежние три TS/JS CRLF отказа видимы.
Root 131/131, strict 19/19, 13 Markdown и 101 локальная ссылка без ошибок.
Повторены modular 32/35/5, presenter 11/2, boundaries 52/52 на каждом reference,
FC API 34 и effects 3, shell full 9 и extension 2, logging 3 на каждой версии.
Остальные результаты Verification results относятся к исходному проходу до #145.

### GitHub updates after review

#133 получает актуальную ссылку на этот ledger и 545 диагностик после #145.
#134 отслеживает выпуск отдельно от исправлений #142. В #93 область работ
по CRLF не менялась.
