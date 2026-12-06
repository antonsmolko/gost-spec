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
План доставлен PR #135, реализация и evidence — в разделе ниже.
Дельты сохраняют заголовки и все сценарии изменяемых main requirements; sync и
archive после реализации выполняются отдельным авторизованным шагом.
Planning PR менял только artifacts и checkpoints; его merge разрешён и выполнен.
Merge реализации и публикация требуют отдельных разрешений.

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

## Implementation evidence

Начало реализации: план PR #135 вмержен в main 4969cbe после двух успешных CI
jobs и пяти resolved review threads. Отдельная ветка #130, версии не меняются.

### 1.1 — baseline / RED

Во внешних копиях установлены npm common 0.8.0 и svelte 0.3.4 (Node 26.11.1).
Старые FC checks получили TS2724 (defineApiOperation отсутствует), TS2314
(ApiEffect требует два аргумента), TS2558 (effector принимает два); modular
svelte-check — 17 errors / 0 warnings. Это ожидаемый RED до изменения примеров.
Артефакты: common dependency openapi-fetch 0.17.0, svelte dependency common
^0.8.0, peer svelte ^5.57.2, engines обоих ^26.0.0. Public root exports/types
проверены в установленных пакетах; workspace gost-kit не используется consumer.

Schema-wide ApiEffect хранит onSuccess с never-input: расширение до root effect
стирает конкретный mapped тип. Поэтому reducer unit tests проверяют descriptor
и непосредственно result actions; callbacks исполняются в app integration,
а точный mapped тип — на concrete factory output. Nested operation.method/url
не выдаётся за восстановление callback-типа и casts не добавляются.

### Проверенная поставка npm

Реальные registry tarballs получены через npm pack --ignore-scripts; все файлы
сверены побайтно с установленными external consumer artifacts (328 common / 8
svelte). Root exports/declarations проверены; никаких workspace imports.

| Package | Registry integrity (sha512) |
| --- | --- |
| @gost-kit/common@0.8.0 | QtZhfbReHhQ6vvw+awfuH+JIUtzWLn4kIfjUL8aFOZZVmboWxgxDJ77e/lhd3b1gWhMEBpWLQQ8qqJ4fS7/Ikg== |
| @gost-kit/svelte@0.3.4 | 1ELxQ2UZxeuO9gzURl+LiopnR9N3qLdEPBP76zvs4v2UgvqbDwfkk42aUn5VyG7zcyNpA+JlMSC8hlCwgAwy6Q== |

### Consumer и application evidence

- FC: check/build и probe:api — 34/34. Отдельно извлечены все 12 полных
  TS source blocks recipe, включая observer с явным путём; после review-правки
  types/build и factory/reducer tests — 15/15.
- Users: check — 0 errors/warnings; unit 32/32, integration/import/parity 28/28,
  build и Chromium 5/5. В listing добавлены оба request/config files; негативные
  type cases проверяются компилятором без подавления ошибок casts/any.
- Empty shell: check/build и legacy Chromium 1/1. Probe: check/build и Chromium
  8/8, включая capture initState/reducer/effector/onError для старого и будущего
  stores. Исходная fixture остаётся пустой, legacy bytes неизменны. Svelte
  autofixer обновлённого ProbeRoot — без issues/suggestions.
- Первый совместный browser запуск empty/probe на одном 4187 был ошибкой
  orchestration: port collision, probe увидел чужой сервер. Эти результаты
  не evidence. Повторный последовательный probe дал 8/8 на собственном сервере;
  итоговые independent evaluations использовали отдельные порты.

### Независимые evaluations

Агенты получили только raw user requests, skill и disposable npm consumers,
без реализации решения или рабочей переписки автора. Исходники/личные profiles
и приватные consumer материалы не использовались.

- FC: создание staff scope directory/state staff; API/effector сохранены;
  затем ClearStaffAction и повтор. Check/probe/API 34/34, reducer 4/4;
  repeat src hashes совпали. Missing createApiEffect export → TS2724 и explicit
  incomplete без нового store/upgrade. В baseline сначала реально упал
  missing-feature probe. Root scope optional: уточнён совет по type filtering;
  Extract с обязательным root исключил бы эти actions. Skill-less control в
  этом раунде не выполнялся; сравнение эффективности с baseline не заявляется.
- Shell: подключение empty store, повтор с идентичными src hashes, check/build,
  legacy 1/1; отдельный probe 8/8 и negative missing artifact/provider. Все три
  Svelte components прошли autofixer без замечаний. Missing-artifact copy вынесена
  в sibling, чтобы ancestor node_modules не маскировал отсутствие пакетов.

### GitHub checkpoints реализации

Planning PR #135 доставлен в main 4969cbe. В #130 и #134 обновляется только
checkpoint реализации; исходные criteria и независимые outcomes сохраняются.
Main specs остаются прежним проверенным контрактом до отдельно разрешённого
sync/archive, новая дельта будет синхронизирована после реализации.

- Feature evaluation: baseline unit 32/32, integration 28/28, Chromium 5/5;
  изменение QueryClearedAction + компонент (изолированный consumer) — unit 44/44,
  integration 29/29, Chromium 6/6. Сначала 8 реальных reducer failures, затем
  GREEN. Повтор запроса — no-op, все 62 source/check/config/listing/lock hashes
  сохранены. Create и store/handlers не переписывались; Svelte autofixer чист.
  Temporary baseline-bytes.json сначала нарушил parity; после удаления этого
  evaluation artifact из набора source files gate прошёл. Это не shipped файл.

Прогресс перед итоговым review — 5/6. Source recipes и три plugin README
помечают новую совместимость как unreleased; старые release tags и их baseline
common 0.5.0 / svelte 0.3.1 сохраняются. Новые plugin versions не назначены.

### Independent implementation review

Reviewer получил полный diff, четыре новых probe files, issue criteria,
план/specs и external npm consumers без переписки автора. Проверил исходный
полный результат, 59 listing blocks, npm tarballs и metadata, FC 34/34 и
recipe 13/13, users unit 32/32 и integration/parity 28/28, пять consumers types.
Лично не повторял browser/root suite; эти результаты автора/evaluation agents
отделены выше. Ниже все четыре finding, без незаписанных deferred dispositions.

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| [ApiClientFactory](https://github.com/antonsmolko/gost-kit/blob/dc2251c5d54428d006fe1dfe13fccf97af3bd002/packages/common/src/api/types/api-client-factory.ts); independent review: private input, not a public basis | <a id="impl-1"></a>I1: configured helper разрешал options.headers, которые клиент перезаписывает | FC request.ts, modular request.types.ts, оба listings | Fixed | Omit также исключает headers; новый expect-error сначала дал TS2578 RED, после исправления types/API 34/34 и integration 28/28 GREEN |
| [#130 request-hook criteria](https://github.com/antonsmolko/gost-spec/issues/130); independent review: private input, not a public basis | <a id="impl-2"></a>I2: caller header маскировал отправку config; signal был проверен только на initial false; plain JS error case не заполнял все headers | Два request probes и users listing | Fixed | Configured modular call не передаёт X-CSRF; caller.abort меняет signal захваченного Request в обоих probes; plain inputs исправлены. Mutants дали RED 2/2 (нет config header), 4/4 в каждом probe (независимый signal); после восстановления 9/9 + 9/9 GREEN |
| [Release history](https://github.com/antonsmolko/gost-spec/blob/4969cbe9be09a3850a0903aa6980ab67e0cc9ced/docs/plugin-releases.md#previous-typed-dispatch-snapshot); independent review: private input, not a public basis | <a id="impl-3"></a>I3: README приписывал всем старым тегам один baseline | Три plugin README | Fixed | Указан только latest released snapshot; более ранние tags сохраняют собственные baselines |
| [Apply and repeat contract](https://github.com/antonsmolko/gost-spec/blob/4969cbe9be09a3850a0903aa6980ab67e0cc9ced/openspec/specs/modular-feature-development/spec.md); independent review: private input, not a public basis | <a id="impl-4"></a>I4: недостаточно evidence создания нового scenario с нуля | Независимая feature evaluation, task 2.2 | Fixed | Независимый users/update создан с нуля: unit 44/integration32/browser6; затем clear draft и повтор: unit56/integration33/browser7; 75 hashes совпали, list/create по 12 files неизменны |

Svelte autofixer и skill-creator quick_validate для трёх skills пройдены.
Системному Python не хватало PyYAML; validator выполнен в отдельном disposable
venv с PyYAML, зависимости репозитория и пользовательского Python не менялись.
Сводный аудит: 18 изменённых Markdown, 127 local links / 23 anchors / 0 ошибок;
поиск удалённых APIs в текущих skills/fixtures чистый. Исторические release
notes и main specs не подменяют проверку новой дельты; они сохраняются до sync.


### Final evidence и disposition

Дополнительный independent feature apply выполнил users/update с нуля на
совместимой synthetic foundation, без реализации из авторской переписки:
7/7 reducer RED на no-op scaffold → создание GREEN; follow-up clear draft
дал 8 RED среди 19 cases → GREEN. Итог и повтор: check 0/0, unit 56/56,
integration/import/parity 33/33, build, Chromium 7/7. 75 hashes совпали после
повтора и всего suite; прежние list/create (по 12 исходных файлов) не изменены.
Исправления evaluation-кода (params.path, instrumentation Request body) остались
в disposable consumer; исходные skills и fixture на этом основании не менялись.
Это закрывает I4 без сужения main-spec application criterion.

I1–I4 исправлены с evidence; никаких открытых или deferred findings нет.
После fixes root npm run check — 129/129; all OpenSpec strict — 15/15;
FC request 9/9 и modular request 9/9, общий API 34/34 и integration 28/28,
FC recipe types проверены повторно. Full diff, unchanged contracts и issue
criteria сверены отдельно от тестов. Новых исходящих файлов вне scope нет;
manifest/catalog/npm workspace versions и release tags не менялись.

FC consumer дополнительно проверен только с common, без Svelte binding.
При очистке temporary dependencies npm удалил и extraneous common (package.json
копировался из intentionally unprepared fixture); common0.8.0 установлен заново
из offline registry cache как явная dependency. Это orchestration error, а не
API regression; итоговые check/probe/probe:api выполняются на common-only tree.
Root package и личные зависимости не менялись.


Реализация представлена в [PR #136](https://github.com/antonsmolko/gost-spec/pull/136),
6/6. Handoff/readiness и checkpoints #130/#134 указывают этот PR; criteria
сохранены. Merge реализации, sync/archive и выпуск не выполнялись.


### Review PR #136

Источники раунда: четыре [inline threads](https://github.com/antonsmolko/gost-spec/pull/136/files)
(одна страница, hasNextPage=false), все summary reviews (четыре, без body),
[PR-level review](https://github.com/antonsmolko/gost-spec/pull/136#issuecomment-7455494238),
все PR comments (один), comments #130 (нет). Подтверждённые reviewer checks и
предыдущие закрытия I1–I4 сохранены; scope, tasks, spec deltas и gates не меняются.

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| [Inline R1](https://github.com/antonsmolko/gost-spec/pull/136#discussion_r4816198673) | <a id="pr136-1"></a>R1: recipe не показывает исполняемую проверку concrete callback result | FC recipe reducer.ts/reducer.test.ts | Fixed | Чистая createLoadUserEffect используется самим reducer и сохраняет concrete type через satisfies RootEffect; два tests проверяют точные success/error dispatch objects. Сначала TS2305 RED; затем 15/15; оба callback mutants дают по одному runtime failure |
| [Inline R2](https://github.com/antonsmolko/gost-spec/pull/136#discussion_r4816208570) | <a id="pr136-2"></a>R2: «все 11» при 12 TS fences | Design consumer evidence, observer path в FC recipe | Fixed | Старый extractor выбирал 11 именованных modules и пропускал непоименованный observer. Ему добавлен src/app/observe-api-failure.ts; теперь все 12/12 реально извлечены и скомпилированы; текущий evidence исправлен |
| [Inline R3](https://github.com/antonsmolko/gost-spec/pull/136#discussion_r4816208698) | <a id="pr136-3"></a>R3: validation README не перечисляет DTO passthrough | FC fixture README | Fixed | Добавлен четвёртый режим без response, соответствующий makeDto/validation.mjs; runtime modes сохранены |
| [Inline R4](https://github.com/antonsmolko/gost-spec/pull/136#discussion_r4816210527) | <a id="pr136-4"></a>R4: избыточный body-in guard | Modular reducer test, users listing, FC recipe | Fixed | Удалён guard, сохранён deepEqual body; обе type checks и parity проходят без обходов типов |
| [PR-level C1](https://github.com/antonsmolko/gost-spec/pull/136#issuecomment-7455494238) | <a id="pr136-5"></a>C1: shell README пропускает callback capture в описании probe | Shell plugin README | Fixed | Перечень явно включает capture всех четырёх callbacks для существующего и будущего store |
| [Опубликованное review](https://github.com/antonsmolko/gost-spec/pull/136#issuecomment-7455494238); independent review: private input, not a public basis | <a id="pr136-6"></a>R6: S14 называл review будущим; строка R6 отделялась от ledger table | Readiness S14; ledger layout | Fixed | Статус отражает повторный review без approval; убран разрыв таблицы, marked видит все 6 строк |

Новая factory — создание уже существующего ApiEffect, без нового effect type,
handler, store, I/O или изменения business transition. Pure callbacks проверяются
на concrete output до widening; запрос и dispatch по-прежнему проверяются отдельно.
Issue criteria/dependencies и progress 6/6 сохранены; обновляется только review
checkpoint/head в #130. Версии/каталоги/теги не меняются.


Проверки review-раунда: root check 129/129, all strict 15/15, FC recipe 12/12
source modules и 15/15 tests; modular types 0 errors/warnings, unit32/32 и
integration/import/parity28/28. Local-link audit: 18 Markdown, 127 links,
23 anchors, 0 ошибок. Полный final diff и неизменённые specs/tasks/issue criteria
проверены отдельно от тестов. Независимый reviewer повторил types/tests и обе
callback mutations, подтвердил исправление всех пяти публичных замечаний;
дополнительные status/layout уточнения также внесены. Root/browser он в этом
раунде не повторял; новая callback фабрика не меняет запрос/dispatch/runtime UI.
Повторного применения skill к приложению или версии/публикации не выполнялось.
