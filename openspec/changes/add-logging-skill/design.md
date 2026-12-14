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
| [#143](https://github.com/antonsmolko/gost-spec/issues/143) | Нужен безопасный logging skill и стандарт | core, logging plugin, три связанные skills | Planned | Decisions 1–5, tasks; реализация пока не начата |
| Независимое review143_plan — private input, not a public basis; публичные критерии: [#143](https://github.com/antonsmolko/gost-spec/issues/143) | Полнота и реализуемость плана | Все planning artifacts, handoff/readiness | No findings | Отдельный агент без авторской переписки сверил issue, public npm declarations и cross-skill contracts; runtime/native не заявлены |

## GitHub issue edits

В #143 добавлен planning checkpoint [PR #144](https://github.com/antonsmolko/gost-spec/pull/144),
реализация 0/4; исходные критерии сохранены.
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
Независимое review плана — no actionable findings; реализация остаётся 0/4.
