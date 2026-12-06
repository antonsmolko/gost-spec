# Design

## Context

Scope и причина — [proposal](proposal.md), публичные criteria —
[gost-spec #130](https://github.com/antonsmolko/gost-spec/issues/130).
База gost-spec: main `373e606e1aa91d79178e2fcba7c8f01a843d4ec9`;
main GitHub и чистое рабочее дерево сверены 06.12.2026.

Публичный upstream baseline — [common README](https://github.com/antonsmolko/gost-kit/blob/dc2251c5d54428d006fe1dfe13fccf97af3bd002/packages/common/README.md),
[рабочая операция](https://github.com/antonsmolko/gost-kit/blob/dc2251c5d54428d006fe1dfe13fccf97af3bd002/examples/functional-core/src/features/user/data/api/load-user.ts),
[Svelte README](https://github.com/antonsmolko/gost-kit/blob/dc2251c5d54428d006fe1dfe13fccf97af3bd002/packages/svelte/README.md).
Требование проекта — обучать агента через исполняемые примеры реального npm API.
Не нужен новый adapter, генератор или проверяющий runtime.

Существующие consumers: `fixtures/functional-core-feature-development`
(app/api + checks/api/validation), `fixtures/modular-feature` (list/create,
operation-modes, types, полный listing) и пустой
`fixtures/svelte-spa-state-foundation` (подключение во внешней копии).
Полный users listing уже проверяется `checks/reference.test.ts`; этот gate
сохраняется. FC recipe содержит устаревшие top-level method/url assertions,
mapResponse и третий generic. Main specs явно привязаны к прежней паре.

## Goals / Non-Goals

Цель — одна проверяемая совместимость трёх skills на npm common 0.8.0 /
svelte 0.3.4, включая новые способы настройки запросов.
Новые application/navigation effects, ESLint policies, массовое форматирование,
перестройка fixtures/tests и release metadata не добавляются: #131–#134.
Presenter, потребительские приложения, runtime gost-kit и auth #122 не меняются.

## Decisions

1. **Мигрировать существующие примеры напрямую.** Использовать
   `define.operation<Paths>()`, `responsePipeline.map`, `ApiEffect<Paths, Action>`
   и `createApiEffector<Paths, Action>`. Удалить ненужные operation unions;
   method/url проверять в `effect.operation`. У factory сохраняется вывод
   mapped/awaited результата и проверка callback actions корневым effect contract.
   Для тестирования success callback предпочтительна конкретная операция до
   расширения типа до root effect; недоказанную корреляцию не скрывать cast.
   Альтернатива — compatibility wrappers — оставила бы выдуманный API в skill.

2. **Добавить небольшой общий HTTP-контракт к имеющимся probes.** Публичная
   синтетическая schema включает path/body и несколько обязательных headers:
   один предоставляется config, другой объявляется environmentHeaders, третий
   остаётся обязательным для запроса. Использовать нейтральные имена и DTO.
   `ApiPaths<typeof config>` связывает клиент, операции и API effect composition.
   Показать case-insensitive сопоставление конфигурации с ключами schema:
   несовместимое configured значение не делает schema header необязательным,
   поэтому отсутствие корректного header в запросе отклоняется. Сам define.config
   не обещает reject несовместимого со schema строкового значения; explicit
   request keys сохраняют schema spelling.
   environmentHeaders — гарантия вызывающей среды, не установка header клиентом;
   synthetic fetch не доказывает browser delivery Origin. Старая форма
   createApiClient<Paths>(options) сохраняет исходные требования schema.
   Примеры размещаются в обоих независимых plugins без cross-plugin references;
   complete users listing продолжает покрывать все его consumer files.
   Альтернатива — один непроверяемый фрагмент — не удовлетворяет #130.

3. **Request hook остаётся транспортной границей.** Показать изменение
   request-id header на сериализованном Request перед выбранным fetch: обе формы
   клиента, per-request fetch override, готовые URL/body/signal/merged headers.
   Hook синхронный, возвращает undefined; async/замена Request недопустимы.
   Его исключение пропускает transport, нормализуется прежним failure путём
   (обычный Error → network, aborted signal сохраняет приоритет), onFailure
   наблюдает failure один раз. Не добавлять новый failure kind, сбор body,
   авторизацию, retries или маскировку данных. Подготовка приватного запроса
   остаётся [#122](https://github.com/antonsmolko/gost-spec/issues/122).

4. **Сохранить границы API и shell.** DTO без response, validation-only,
   mapper-only и validation+mapping проверяются отдельно; direct request остаётся
   DTO. Ошибки validator/mapper идут в effect onError, а не client onFailure;
   HTTP/transport ошибки пропускают pipeline. AppError code/message/path,
   defaultError, исключения mapErrors, observer, callback и dispatch сохраняют
   прежние самостоятельные проверки. Shell проверяет захват initState, reducer,
   effector и onError при создании: замена полей config влияет только на будущие
   stores. Один provider/store, свежие defaults, reset exclusions и typed dispatch
   не меняются; reset не становится router middleware.

5. **Проверять артефакт, а не соседний checkout.** Во внешних disposable
   consumers установить точные npm версии; записать registry source/integrity,
   public exports, Node/peer/dependency ranges и команды/результаты. Подтвердить
   svelte → common ^0.8.0, Node ^26.0.0 и фактический Svelte peer.
   Новый контракт сначала получает RED type/behavior case, затем обновление
   примера. После runtime/type проверок — listing parity, UI/browser regressions,
   применение/изменение/повтор skill в требуемых независимых оценках, root suite,
   strict validation, ссылки и аудит полного diff. Недоступный пакет или проверка
   оставляют конкретный incomplete; npm metadata сами по себе не evidence выполнения.

## Risks / Trade-offs

- Schema-wide effect type меняет прежнее narrowing → проверять concrete factory
  output и публичные типы без any/обхода type checker.
- Config ослабляет обязательность headers → negative cases сохраняют требования
  к остальным headers/path/body и прежнему конструктору.
- Три независимых recipes могут разойтись → source/parity checks и поиск удалённых
  API в актуальных инструкциях; исторические changelog/архивы не переписываются.
- Unreleased content и старые immutable tags различаются → сохранить версии и
  теги, обновить только текущий compatibility snapshot; выпуск отдельно в #134.

## Migration Plan

Один implementation PR после review плана; шесть задач — [tasks](tasks.md).
Дельты сохраняют заголовки и все сценарии изменяемых main requirements; sync и
archive после реализации выполняются отдельным авторизованным шагом.
Сейчас пишутся только planning artifacts и checkpoints; runtime-проверки новой
связки ещё не выполнены в рамках #130. Merge и публикация не разрешены.

## Review ledger

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| [gost-kit define.test.ts](https://github.com/antonsmolko/gost-kit/blob/dc2251c5d54428d006fe1dfe13fccf97af3bd002/packages/common/src/api/lib/define.test.ts); independent review: private input, not a public basis | Config не отклоняет несовместимую строку header сразу | design decision 2; FC delta | Fixed, independently confirmed closed | Public wrongValue case и api-paths.ts: header остаётся обязательным для запроса; сценарий и design исправлены |

Источники на старте: body и все comments gost-spec #130 (comments отсутствуют),
текущие specs/recipes/fixtures и публичный upstream baseline выше. Независимый
reviewer получил только issue/artifacts и публичный код, без рабочей переписки;
проверил весь planning diff, сохранность всех прежних scenarios, ссылки и scope.
После правки header finding открытых actionable замечаний нет. Это planning
review, не проверка runtime или npm consumers.

Проверки planning snapshot (Node 26.11.1): npm run check — 129/129;
openspec validate --all --strict — 15/15; local-link audit восьми Markdown —
79 ссылок / 17 anchors / 0 ошибок. Полный diff и unchanged specs/recipes сверены:
main specs сохраняют старую проверенную связку до будущего sync, а новая дельта
не заявляет уже полученное runtime evidence. Implementation progress — 0/6.

### GitHub issue edits

Criteria [#130](https://github.com/antonsmolko/gost-spec/issues/130) сохранены;
к body добавлен planning checkpoint и ссылка на ветку change. В таблице
[#134](https://github.com/antonsmolko/gost-spec/issues/134) изменён только статус
#130: план подготовлен, реализация 0/6. Отдельные outcomes #131–#133 сохранены.
Handoff/readiness также фиксируют уже подтверждённый merge #129; прежний статус
«на повторном ревью» заменён фактом main 373e606.

### Review PR #135

Прочитаны все источники раунда: [summary review](https://github.com/antonsmolko/gost-spec/pull/135#pullrequestreview-6209373481),
пять inline threads (одна страница, hasNextPage=false), все PR comments и comments
issue #130 (оба списка пусты). Прежнее подтверждённое закрытие header finding
сохранено. Новые замечания касаются ссылок и точности формулировок; контракт,
дельты, шесть implementation tasks и scope не меняются.

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| [Inline R1](https://github.com/antonsmolko/gost-spec/pull/135#discussion_r4815777027) | <a id="r1"></a>R1: S14 не указывает plan PR | readiness S14 | Fixed | Добавлена ссылка PR #135 и статус «на review», 0/6 сохранено |
| [Inline R2](https://github.com/antonsmolko/gost-spec/pull/135#discussion_r4815777033) | <a id="r2"></a>R2: handoff не указывает plan PR | handoff «Текущая работа» | Fixed | Добавлена ссылка PR #135; relative proposal link корректен внутри feature snapshot и сохранён |
| [Inline R3](https://github.com/antonsmolko/gost-spec/pull/135#discussion_r4815777038) | <a id="r3"></a>R3: дата merge и проверки не разделены | handoff #129 | Fixed | GitHub merged_at=2026-11-28T21:48:58Z; явно указаны merge 28.11.2026 (UTC) и проверка 06.12.2026 |
| [Inline R4](https://github.com/antonsmolko/gost-spec/pull/135#discussion_r4815777042) | <a id="r4"></a>R4: та же неоднозначность даты | readiness «Выпуск #126» | Fixed | Те же точные UTC merge date и дата проверки; SHA 373e606 сохранён |
| [Inline R5](https://github.com/antonsmolko/gost-spec/pull/135#discussion_r4815777048) | <a id="r5"></a>R5: proposal смешивает параметры операции и вход hook | proposal «What Changes» | Fixed | Явно указан сериализованный Request до выбранного fetch; опубликованный ApiClientOptions.onRequest принимает только { request: Request } |

Точность даты сверена с [PR #129](https://github.com/antonsmolko/gost-spec/pull/129),
вход hook — с [публичным ApiClientOptions](https://github.com/antonsmolko/gost-kit/blob/dc2251c5d54428d006fe1dfe13fccf97af3bd002/packages/common/src/api/types/api-client-options.ts).
Независимое повторное review не требуется по AGENTS.md §6: исправлены только
wording и ссылки; предыдущее независимое review контрактов сохранено.
Criteria issues #130/#134 сохранены: они уже указывают PR #135 и 0/6;
локальные checkpoints приведены в соответствие с ними. В checkpoint #130
обновляется только указатель head после review-правок; #134 не меняется.

Повторные проверки раунда: npm run check — 129/129; OpenSpec all strict —
15/15; восемь Markdown — 79 local links / 17 anchors / 0 ошибок; все пять
индивидуальных ledger anchors существуют. Полный final diff и неизменённые
сценарии/задачи/issue bodies сверены отдельно: конфликтов нет, specs/tasks
байт-в-байт сохранены относительно f65d416. Runtime evidence новой связки
по-прежнему не заявляется.
