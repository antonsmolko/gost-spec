# Design

## Context

Основание — [#143](https://github.com/antonsmolko/gost-spec/issues/143),
scope — [proposal](proposal.md). База gost-spec: main `741bea1`; #138/#140
доставлены, #142 открыт. Чужие implementation branches и release #134 не меняем.

Baseline: registry common **0.9.0**, Node ^26.0.0, проверенный npm tarball
`sha512-OfsG7QTsx2BqnOot/camSEZ++WnhJA5p1voBoo22KBCKE39LoFgE2DBMgjfZaBfM0Fi0APJtbOBcsz0UnAkkCQ==`.
Public declarations и содержание пакета прочитаны: logger — объект;
formatLog строит текст, throwError создаёт Error и не логирует; reportError
не экспортируется. Официальные [README](https://github.com/antonsmolko/gost-kit/blob/2c5b1a918bc1ee12562ee73a07fd35830590e8a9/packages/common/README.md#error-logging)
и [maintained logger tests](https://github.com/antonsmolko/gost-kit/blob/2c5b1a918bc1ee12562ee73a07fd35830590e8a9/packages/common/src/logger/lib/logger.test.ts)
подтверждают передачу Error/cause/context в console без маскирования.
[OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html#data-to-exclude)
— baseline для проверки происхождения и исключения чувствительных данных.
Требование проекта — безопасная диагностика обычной консоли, без мониторинга.

Обнаружен конфликт с выполненной, но ещё не синхронизированной
[дельтой #131](../use-shared-application-effects/specs/svelte-spa-state-foundation/spec.md):
она требует передать исходный Error именно в logger. При safe-output policy
исходный Error остаётся входом onError, а выводом становится безопасная проекция.
Новая MODIFIED delta сохраняет оба сценария и явно меняет эту границу.

## Goals / Non-Goals

**Goal:** один результат — reusable logging skill, общий proposed стандарт и
согласованные примеры, которые сохраняют полезные module/operation/stage/status
без вывода секретов. Английский consumer content, русский planning/evidence.

**Non-Goals:** библиотечный logger/reportError API, универсальный sanitizer,
рекурсивный обход ошибок, шифрование, transports/monitoring/BFF, auth migration,
изменение runtime/версий gost-kit и публикация без отдельного разрешения.

## Decisions

1. **Разделить правило и технологию.** Общий proposed CORE-SECURITY-002 в
   packages/core/security/diagnostic-logging.md, с README/inventory/content-approval
   строками; без автоматического принятия или изменения независимых npm versions.
   Отдельный plugins/gost-logging/skills/gost-logging/SKILL.md и локальные references
   для общих правил, TypeScript/GOST и примеров ожидаемого вывода. Плагин отдельно
   устанавливается через оба существующих каталога, с собственной начальной
   0.1.0 unreleased. Не помещаем общий стандарт в frontend/TypeScript: он нужен
   также другим языкам и приложениям без FC.

2. **Выбирать данные до вызова logger.** Существующий logger проекта сохраняется.
   Module/operation/message — известные константы приложения; runtime strings
   (включая trigger type/name) разрешаются только явным конечным набором значений,
   неизвестные заменяются фиксированным unknown/опускаются. HTTP method выбирается
   из известных значений, status — проверенный целый HTTP status. Отсутствие
   метаданных не отменяет запись операции/этапа, но не разрешает dump исходного
   объекта. Пароли, токены, cookie/auth headers, персональные данные, URL с query,
   request/response/state/payload не копируются; arbitrary error.message/name,
   stack и вложенный cause также не считаются безопасными строками.

3. **Cause и создание ошибок.** Показываем throwError с постоянным сообщением:
   создание ошибки не равно её выводу. Локальный пример reportError получает
   unknown cause, классифицирует его в фиксированные категории (например,
   URIError по известному классу), без чтения произвольного name/message/stack.
   formatLog вызывается один раз для `[routing/create-router-conditions]
   Failed to redirect`; metadata отдельно `{ cause: 'URIError' }`. Проверяются
   реальные аргументы console (включая formatter/style prefix), не только
   итоговый текст, чтобы вложенный объект не утёк незаметно. Ошибку логирует
   выбранный обработчик, а нижние уровни не повторяют её на каждом rethrow.

4. **Store boundary и существующие примеры.** onError остаётся синхронной точкой
   расширения с исходным failure/Error/cause; dispatch semantics не меняются.
   Reporter выбирает kind и известные action/effect labels, а не весь failure.
   reset/dispatch не имеют action: исходный invalid dispatch path не логируется.
   readState/reducer/writeState/effect проверяются отдельно; ошибки API с result
   action не превращаются автоматически в повторную infrastructure запись.
   Shell/feature application-effects recipes, reporter tests и listing меняются
   согласованно: identity ошибки проверяется внутри onError, console получает
   только проекцию. FC получает контекстную связь с logging, без handler в фиче.
   Существующие common 0.8.0/svelte 0.3.4 consumers сохраняют baseline; новые
   logging examples проверяются на common 0.9.0 и используемом публичном API 0.8.0,
   без общего dependency upgrade. Локальные references остаются самодостаточными:
   соседний plugin не становится обязательным prerequisite для чтения skill.

5. **Проверка поведения и поставка.** Синтетический внешний consumer
   fixtures/logging-development; before/after задания: failed login, effect error,
   redirect с токеном в query. Снимки инструкций, одинаковые исходные входы,
   независимый evaluator; сохраняем диагностику и проверяем все аргументы вывода
   на тестовые canary secrets, включая вложенные causes и неизвестные trigger
   names. Missing logger/API → incomplete, не выдуманный library export.
   Baseline может пройти: не обещаем улучшение без evidence. Стандарт проверяется
   в реальном core tarball, plugin — штатным checker и native candidate discovery
   в чистых профилях Codex/Claude. Без native evidence readiness incomplete.

## Risks / Trade-offs

- Без raw Error менее подробный вывод → оставить module/operation/stage/status
  и фиксированную категорию cause; исходная ошибка доступна обработчику внутри
  приложения, но не выводится автоматически. Не обещаем скрытое хранение ошибок.
- #133/#142 может менять те же examples → брать фактический main, сохранять
  согласованный spacing и обновлять parity без поглощения чужого outcome.
- Публикация #134 уже имеет scope → #143 не добавляется в него автоматически;
  установка candidate не означает доступность release tag.

## Migration Plan

Один implementation PR: стандарт/skill/fixtures/связи и обновлённая safe-output
граница. RED console-output tests до исправлений, GREEN после. Контент и native
готовность проверяются отдельно от release approval; rollback — revert этого PR.
Sync/archive по отдельному разрешению: #130 → #131 → #143 для shell requirement;
#132 и другие активные changes не архивируются этим заданием.
`openspec validate` сейчас сообщает INFO: MODIFIED header ещё отсутствует в main.
Это ожидаемая зависимость от sync #131; standalone archive #143 до него не готов.
Успешная structural validation не выдаётся за готовность архивирования.

## Review ledger

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| [#143](https://github.com/antonsmolko/gost-spec/issues/143) | Нужен безопасный logging skill и стандарт | core, logging plugin, три связанные skills | Implemented | Decisions 1–5, [evidence](#candidate-verification) |
| Независимое review143_plan — private input, not a public basis; публичные критерии: [#143](https://github.com/antonsmolko/gost-spec/issues/143) | Полнота и реализуемость плана | Все planning artifacts, handoff/readiness | No findings | Отдельный агент без авторской переписки сверил issue, public npm declarations и cross-skill contracts; runtime/native не заявлены |
| review143_impl — private input, not a public basis, [#143](https://github.com/antonsmolko/gost-spec/issues/143) | Проверка класса исключения может сама выбросить ошибку на revoked Proxy | logging.ts, logging.test.ts, typescript.md | Fixed | Воспроизведено TypeError, затем 87c7d0a ограничивает try/catch классификацией, сохраняет запись с unknown. Повторены native checks |

## GitHub issue edits

После review #145 обновлён implementation checkpoint #143. Указаны 131/131
и проверка foundation. Критерии, зависимости и scope выпуска сохранены.

В #143 сохранены исходные критерии и добавлен implementation checkpoint
[PR #145](https://github.com/antonsmolko/gost-spec/pull/145), 4/4 на review.
Повторное независимое ревью подтвердило исправление 87c7d0a без новых замечаний.
План #144 в main `4ef621d`. База #145 переключена на main для проверки CI.

В #143 добавлен planning checkpoint [PR #144](https://github.com/antonsmolko/gost-spec/pull/144),
на этапе планирования было выполнено 0/4. Текущий статус указан выше.
#134, gost-kit #74/#4 и asc-admin #85 не расширяются и не закрываются этим планом.
GitHub #74 при первичном чтении вернул TLS timeout; последующее REST-чтение
успешно: OPEN, дизайн маскирования ещё отдельная задача. Body #4 прочитано: это
будущее проектирование useLogger, а не свидетельство существующего public API.
Handoff также сверён с live PR #142: он открыт, реализация 3/3; его scope не менялся.

## Planning verification

14.12.2026: root npm run check — 129/129; openspec validate --all --strict —
19/19, с явным INFO о prerequisite sync #131 перед archive; git diff --check чисто.
Восемь изменённых Markdown: 88 локальных ссылок/якорей без ошибок. Public npm
common 0.9.0 tarball и exports проверены; это не runtime proof будущих examples.
Независимое review плана — no actionable findings; на этапе планирования было выполнено 0/4.

## Candidate verification

На revision `81608663031d6d13540dda663e4ec77f5b5e7465` проверен git archive
обоих каталогов и plugins. Tree gost-logging `6bc0bc59030712a2759cd21f0a0153d6a22e9212`.
Чистые HOME/CODEX_HOME/CLAUDE_CONFIG_DIR, local marketplace add, установка
только gost-logging@gost 0.1.0. Codex 0.177.4 plugin list и app-server
skills/list показали enabled gost-logging:gost-logging. Claude Code 2.1.308
plugin list/details показали один skill, без hooks, agents, MCP и LSP.
Оба cache tree совпали целиком с candidate по diff -r (9 файлов).
SHA-256 для SKILL.md, selection.md, typescript.md соответственно:

- `13db4c9b76d64e4dfd14c2de3f773b54008ade07338f3b54d18f0d4beba42bc9`
- `731fd32995324fceb84231493ddcbd24ae77c78326b422540dffac1e77f551c9`
- `f6ababe6c6b68183bd50ee515255b911ca7bb22c6acb82af072c9cc98788bc6a`

Проверены local snapshot и discovery, без запуска skill при установке,
изменения приложения, версий соседних plugins или создания release tag.

## Implementation verification

- [Независимые ответы на одинаковые задания](evaluation.md), candidate 6e66dee.
  На исходных данных оба результата успешны. Подмена строк и статуса выявила
  утечки до skill в двух сценариях из трёх. После skill на этих данных утечек нет.
  Последующая правка 87c7d0a касается отдельного случая revoked Proxy.
- RED до правок: прежний reporter передал исходный Error, в небезопасных
  временных примерах упали все три проверки logging. Сравнение полных calls
  теперь включает formatter, style, text и metadata. Типы и 3/3 tests проходят
  в отдельных установках npm common 0.9.0 и 0.8.0. Полный logging.ts совпадает
  с recipe. Синтетические проверки не гарантируют маскирование других входов.
- Внешние consumers на common 0.8.0, svelte 0.3.4 для UI. FC types, API 34/34,
  effects 3/3. Modular feature types, unit 32/32, integration 35/35 с parity,
  build и Chromium 5/5. В копии shell извлечены четыре модуля extension,
  types, build и Chromium 2/2 включая identity Error/cause внутри onError.
- Catalog RED 2/2 до добавления plugin. GREEN 67/67 distribution включая
  missing/empty/escape. Node 26.11.1 npm run check 131/131, skill validation,
  strict OpenSpec 19/19 с прежним INFO для sync #131. Core npm pack 0.1.0,
  12 файлов, shasum 7595704053e2f532235564845f0ab207d6cb74d0, draft совпадает
  побайтово. Empty changeset фиксирует отсутствие выпуска и bump.
- Проверены полный diff к aa5418e, локальные ссылки и якоря, действующие
  документы, #131/#134/#143 и обсуждения #144/#145. Исторический контракт
  #131 уточнён дельтой этого change. Независимое review без переписки автора
  выявило одну проблему, см. [ledger](#review-ledger).

## PR 145 review

Прочитаны комментарии #143, обсуждения, reviews и threads PR #144 и #145.
В #145 один [итог](https://github.com/antonsmolko/gost-spec/pull/145#issuecomment-7712748560)
и два inline review без дополнительного текста. В #143 и #144 замечаний нет.

### R1 Foundation

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| [1](https://github.com/antonsmolko/gost-spec/pull/145#issuecomment-7712748560) | Утечка error/path/action | shell foundation.md | Fixed | Chromium воспроизвёл CANARY в payload и исключении. В 8160866 фиксированный текст и kind, проверены все аргументы для шести стадий. Типы, build, 9/9 Chromium с legacy |

### R2 Sync order

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| [2](https://github.com/antonsmolko/gost-spec/pull/145#issuecomment-7712748560) | В #131 виден прежний контракт | design, tasks и shell delta #131 | Annotated | Сохранена история проверок PR #138. Пометки указывают на #143 и границу onError. Порядок уже задан в Migration Plan. Сначала #130, затем #131 добавляет заголовок, только потом #143 его меняет |

### R3 Recipe parity

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| [3](https://github.com/antonsmolko/gost-spec/pull/145#discussion_r4919683257) | Нет автоматического сравнения | tests/integration/logging-recipe.test.ts, fixture README | Fixed | При односторонней правке logging.ts тест упал. После обновления recipe проходит. npm run check требует один блок по пути и полное совпадение |

### R4 Redirect

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| [4](https://github.com/antonsmolko/gost-spec/pull/145#discussion_r4919686345) | Неясный результат при сбое навигации | logging.ts и typescript.md | Clarified | Локальный обработчик завершает необязательную попытку после одной записи. Комментарий рядом с функцией требует сохранить rejection, если он нужен вызывающему коду. Проверка await и количества записей проходит на обеих версиях |

### R5 Planning snapshot

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| [5](https://github.com/antonsmolko/gost-spec/pull/145#issuecomment-7712748560) | Неясный статус 0/4 | GitHub issue edits | Fixed | Указан этап планирования, текущая реализация 4/4 |
| review145round — private input, not a public basis, [#145](https://github.com/antonsmolko/gost-spec/pull/145#issuecomment-7712748560) | Проверка исправлений | Полный diff aa5418e…8160866 | No findings | Независимая проверка 41 файла и всех пяти замечаний. Native и browser повторил автор |
