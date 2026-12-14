# Design

> История #131. Первоначальная проверка передачи Error в logger относится к PR #138.
> В [#143](https://github.com/antonsmolko/gost-spec/issues/143) исходная ошибка и cause
> остаются внутри onError. Logger получает только выбранные безопасные поля.
> Порядок синхронизации: #130 → #131 (ADDED) → #143 (MODIFIED).

## Context

Мотивация — [proposal](proposal.md), публичные критерии —
[#131](https://github.com/antonsmolko/gost-spec/issues/131).
База: main `21ba89a`, доставленный #130; common 0.8.0 / svelte 0.3.4.
Основные specs ещё не синхронизированы с завершённым
[update-skills-for-kit-v8](../update-skills-for-kit-v8/proposal.md).
Этот change добавляет требования, не заменяя его compatibility delta.

Официальная база: [common README](https://github.com/antonsmolko/gost-kit/blob/dc2251c5d54428d006fe1dfe13fccf97af3bd002/packages/common/README.md),
[maintained effector example](https://github.com/antonsmolko/gost-kit/blob/dc2251c5d54428d006fe1dfe13fccf97af3bd002/examples/functional-core/src/store/fc/effector.ts)
и [navigation example](https://github.com/antonsmolko/gost-kit/blob/dc2251c5d54428d006fe1dfe13fccf97af3bd002/examples/functional-core/src/store/navigation.ts).
Их public exports и declarations npm 0.8.0 проверены при планировании.
Требование проекта сверх upstream example — переход create → list с ожидаемой
инициализацией через публичный entrypoint, сохраняя независимость сценариев.

## Goals / Non-Goals

**Goals:** исполняемые примеры композиции опубликованных application effects,
переходов и общего reporter в трёх recipes с путями файлов.

**Non-Goals:** новый runtime/router/guards/reset timing, миграция asc-admin,
import policies #132, оформление #133, версии и выпуск #134.
Пустой shell и API-only употребление остаются допустимыми.

## Decisions

1. **Использовать общий контракт.** AppEffect<Paths, Action, Target>,
   createAppEffector<Paths, Action, Target>({ api, navigation }) и
   DispatchActionEffect берутся из common. Обе зависимости обязательны;
   частичного конструктора или фиктивного navigation не придумываем.
   Пользовательские handlers добавляются через effecting. Локальный FC helper
   createAppEffector переименовываем в createApplicationEffector,
   чтобы не смешивать его с экспортом библиотеки. Альтернатива — сохранить
   ручные API/navigation handlers — оставила бы расходящиеся контракты.

   Во FC consumer источник navigation — фабрика src/app/navigation.ts:
   настоящий createNavigationAdapter с routes { home: { path: '/' } } и
   инжектируемыми router/location. Integration tests передают memory router
   (записывает push/replace) и location с origin https://app.example.invalid;
   проверяют NavigateEffect на home через общую композицию. Это test doubles
   портов, а не no-op navigation: URL и target проверяет библиотечный adapter.
   Новый бизнес-сценарий или UI-маршрутизатор FC fixture не нужен. API-only
   вариант отдельно использует createApiEffector; обязательные api/navigation
   относятся к полному createAppEffector, а не ко всем FC приложениям.

2. **Навигация принадлежит приложению.** В users fixture локальный effect.to
   заменяется target/mode/replace. Приложение инжектирует routes, router и location
   в createNavigationAdapter; сценарий create не импортирует внутренности list.
   Для существующего учебного переключателя страниц используем per-instance
   bridge: после создания единственного store привязываем его dispatch;
   router callbacks последовательно ожидают PageOpenedAction и публичный
   enterList/enterCreate. Вызов до привязки явно ошибочен, без silent fallback.
   Это адаптация учебного переключателя, а не новый маршрутизатор или middleware.
   Отдельные эффекты в одном массиве не задают последовательность: они
   исполняются параллельно. DispatchActionEffect проверяем отдельно как
   типизированную передачу action с ожиданием завершения.

3. **Политика переходов проверяется на границе.** Routes и allowlist задаёт
   приложение; API-данные не становятся доверенными URL автоматически.
   Router mode — по умолчанию, replace — false; неизвестная цель и отклонённый
   Promise маршрутизатора достигают общего store reporter. Document mode
   резолвит абсолютный либо относительный target против location.origin;
   допускает только итоговый HTTP(S) URL при точном совпадении с
   нормализованным полным URL allowlist:
   query/hash значимы, пустой/отсутствующий allowlist запрещает даже same-origin.
   Проверяем assign/replace, относительный /api/auth/login и эквивалентный
   абсолютный URL, invalid target, снимок политики
   при создании adapter. Malformed URL в конфигурации может бросить при создании;
   не обещаем, что любой non-HTTP entry отвергается уже конструктором — выполнение
   такого target запрещено. HTTP redirect chain не проверяется адаптером.
   Fake router/location позволяют проверять это без реального document redirect.

4. **Reporter и shell расширение.** Пустой foundation остаётся пустым;
   отдельный пример расширения показывает обе зависимости общего effector и
   custom handler на том же store. Reporter вызывает объект logger.error,
   передавая исходный Error и диагностический context, сохраняя cause.
   formatLog/throwError показываем лишь при необходимости; автоматического
   маскирования секретов нет. Навигационная execution failure отличается от
   API error action; resolved dispatch не является обещанием успешного перехода.
   Не вводим ложную историю исправления вызова logger(): такого вызова не было.

## Risks / Trade-offs

- Разъезд recipe и fixture → сверка всех полных file-path blocks и type/runtime
  checks внешних consumers на npm artifacts; pure reducer tests через фабрики
  state сохраняются отдельно от integration tests.
- Потеря существующих guarantees → сохраняем #130 API/config/onRequest,
  typed dispatch, context, reset, capture четырёх callbacks и error gates.
- Слишком широкий пример → расширяем существующие fixtures; не добавляем
  отдельный router package или собственный logging framework.

## Migration Plan

Один implementation PR: RED boundary tests, обновление трёх recipes/fixtures,
GREEN type/runtime/browser и независимая проверка полного результата.
Версии/manifests/tags остаются прежними; публикация отдельно в #134.
Rollback — revert implementation PR. Sync/archive требует отдельного разрешения:
сначала #130, затем этот change; автоматически не выполняется.

## Review ledger

Снимок планирования до apply; актуальная реализация и проверки приведены ниже.

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| [Issue #131](https://github.com/antonsmolko/gost-spec/issues/131) | Опубликованные effects ещё не отражены цельным примером | Три recipes и consumer fixtures | Planned | Decisions 1–4; implementation tasks остаются открытыми |
| Независимое review review131_plan — private input, not a public basis; публичные критерии: [#131](https://github.com/antonsmolko/gost-spec/issues/131) и [#134](https://github.com/antonsmolko/gost-spec/issues/134) | Проверка полного planning результата | Change, handoff/readiness | No findings | Отдельный агент без авторской переписки сверил contracts с pinned public source и npm declarations; runtime не заявлен |

## GitHub issue edits

06.12.2026 обновлены публичные bodies: [#130](https://github.com/antonsmolko/gost-spec/issues/130)
получила delivery checkpoint main `21ba89a` и следующий шаг;
[#131](https://github.com/antonsmolko/gost-spec/issues/131) — planning checkpoint
[PR #137](https://github.com/antonsmolko/gost-spec/pull/137), 0/4;
[#134](https://github.com/antonsmolko/gost-spec/issues/134) — актуальные две строки
очереди. Критерии сохранены, реализация #131 и выпуск не объявлены завершёнными.
В review round 1 checkpoint #131 уточнён: первое private review относится к
исходному плану, шесть последующих публичных замечаний исправлены; критерии
и зависимости #131/#134 не менялись, body #134 повторно сверено без правок.

Apply: Bodies #131/#134 обновлены implementation checkpoint и ссылкой на PR #138:
план PR #137 доставлен main a949007, реализация 4/4 на review. Критерии/зависимости
сохранены; публикация, archive/sync и применение к asc-admin не заявляются.

PR #138 review: в checkpoint #131 уточнён источник 15 reducer tests (полный
закоммиченный API recipe, отдельный consumer), критерии/зависимости сохранены.
Body #134 проверено без изменений: нового outcome или release approval нет.

## Planning verification

Исторический снимок до apply; актуальная реализация описана в Implementation evidence.

06.12.2026: прочитаны body/comments #131/#134 (комментариев нет), merged PR #136
и закрытая #130. Сверены main specs, completed #130 delta, текущие три recipes,
fixtures и pinned upstream exports/example. Конфликтов с действующими гарантиями
не найдено; реализация и её runtime проверки остаются 0/4.

Проверки planning diff: npm run check — 129/129; openspec validate --all --strict —
16/16; восемь затронутых Markdown, 80 локальных ссылок/якорей — без ошибок;
git diff --check — чисто. Это проверка текущего дерева, не evidence реализации #131.

## Review round 1

Исторический снимок planning review до apply (PR #137); указанные здесь 0/4
относятся к тому этапу. Актуальный статус — [Implementation checkpoint](#implementation-checkpoint) ниже.

Прочитаны все шесть inline threads (одна страница, hasNextPage=false), все шесть
summary reviews и [PR-level итог](https://github.com/antonsmolko/gost-spec/pull/137#issuecomment-7458969878)
на head 8ba0b9c. Ранее reviewer-confirmed closures отсутствуют. Исходное private
planning review выше описывает предыдущую ревизию и не отменяет эти находки.

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| [R1](https://github.com/antonsmolko/gost-spec/pull/137#discussion_r4817173495) | Не определён источник FC navigation | design, tasks 1.1 | Fixed | Decision 1: src/app/navigation.ts, настоящий adapter home→/, инжектируемые router/location; integration проверяет вызов router. API-only вариант отдельно |
| [R2](https://github.com/antonsmolko/gost-spec/pull/137#discussion_r4817173569) | Relative document target не указан явно | modular delta, design, tasks 2.1 | Fixed | Resolution absolute/relative против origin до проверки HTTP(S)/exact allowlist; /api/auth/login и эквивалентный absolute target включены в checks |
| [R3](https://github.com/antonsmolko/gost-spec/pull/137#discussion_r4817185381) | Не закреплено имя локального helper | design, tasks 1.1 | Fixed | Выбрано createApplicationEffector; критерий #131 о различении library/application names не меняется |
| [R4](https://github.com/antonsmolko/gost-spec/pull/137#discussion_r4817174253) | Дублирование нормативных гарантий | FC/shell deltas | Fixed | Удалены повтор state factories и список существующих shell guarantees; прежние требования main/#130 и regression tasks остаются в силе |
| [R5](https://github.com/antonsmolko/gost-spec/pull/137#discussion_r4817174471) | Потерян указатель planning delivery #130 | handoff, readiness S14 | Fixed | Восстановлены PR #135 / main 4969cbe рядом с implementation delivery PR #136 / 21ba89a |
| [R6](https://github.com/antonsmolko/gost-spec/pull/137#discussion_r4817174569) | Заголовок требования называет артефакт | shell delta | Fixed | Application effector extension and error reporting guidance; новое ADDED имя ещё не синхронизировано в main |

Scope и критерии #131/#134 сохранены; дополнительного outcome нет. Proposal
не требует изменения: источники зависимостей уточняют уже заявленную композицию.
Реализация по-прежнему 0/4, новые runtime checks пока только запланированы.

Повторные проверки round 1: npm run check — 129/129; openspec validate --all
--strict — 16/16; 80 локальных ссылок/якорей в восьми Markdown — без ошибок;
git diff --check — чисто. Полный PR diff сверён, main specs и completed delta
#130, source recipes и bodies/comments #131/#134 повторно проверены на конфликты.
Независимая проверка полного результата review137_round1 — private input, not
a public basis; публичные основания — шесть threads в таблице и критерии #131.
Отдельный агент без авторской переписки подтвердил исправление всех шести
замечаний, no actionable findings; сверил pinned source, specs/#130 и границы
scope. Runtime #131 не проверялся: implementation остаётся 0/4.

## Implementation evidence

План доставлен PR #137 в main a949007. Реализация ведётся отдельно на
feature/gost-spec-131-application-effects-implementation, версии не меняются.

- Task 1.1: внешний common 0.8.0 consumer, checks/effects.mjs RED 0/3:
  прежние handlers игнорировали NavigateEffect/DispatchActionEffect и rejection.
  После общей композиции GREEN 3/3, type negatives проходят; API-only probes
  34/34; отдельно API recipe `src/features/user/fc/reducer.test.ts` — 15/15.
  Это код из закоммиченного
  [Public API recipe](../../../plugins/gost-functional-core/skills/gost-functional-core/references/functional-core.md#reducertestts),
  восстановленный вместе с остальными 11 модулями в отдельном ESM consumer;
  команды: `npx tsc`, `node --test dist/features/user/fc/reducer.test.js`.
  Это не API/effects probes фикстуры и не private-generated staff suite.
  Семь полных модулей нового
  application-effects recipe совпадают с компилируемым fixture.
- Task 2.1 RED: CreatedAction unit case ожидает target:list; прежний reducer
  возвращает to:list. Проверено на реально установленном common 0.8.0 после
  npm ci --offline внешнего consumer; ошибка прежнего disposable node_modules
  с отсутствующим responsePipeline не считается behavioral evidence.
- Task 2.1 GREEN: type/svelte-check без ошибок/предупреждений; unit 32/32,
  integration 35/35, build и Chromium 5/5. 63 file-path blocks users recipe
  совпадают с checked consumer; negative parity/import checks сохранены.
  Новые boundary cases покрывают relative/absolute/exact URL, empty allowlist,
  scheme/malformed/unknown target, snapshots, bridge binding и awaited entry,
  custom AlertEffect/forwarding и доставку failures в store reporter.
- Task 3.1: reporter RED ожидал вызов logger.error, получил 0; GREEN сохраняет
  исходный Error/cause/context. Четыре полных модуля shell extension извлечены
  дословно во внешний consumer: check/build и Chromium 2/2 (включая legacy).
  Прежний foundation/context/reset/callback capture probe — check и 8/8 browser.
- npm tarball bytes сверены с installed artifacts: common 0.8.0, 328 файлов
  в FC/feature; svelte 0.3.4, 8 файлов в shell. Integrity совпадает с #130.
- Distribution metadata: существующий accepts-local-snapshot test RED на двух
  новых references; список обязательных references расширен ровно этими файлами.
  Validation rules и схемы каталогов не меняются; новые файлы также обязательны
  для self-contained поставки. Это доставка тех же recipes в scope #131.

## Independent implementation verification

Все agent reports ниже — private input, not a public basis; публичные actionable
основания — [#131](https://github.com/antonsmolko/gost-spec/issues/131),
[#134](https://github.com/antonsmolko/gost-spec/issues/134) и pinned upstream
в Context. Private consumer files в плагины не копируются.

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| Baseline eval131_baseline; public #131 | Старые skills не показывали shared application effects | FC/feature references | Addressed | Baseline в итоге исполним через public declarations; это не объявлено провалом агента. Новые references дают полный проверенный пример |
| review131_implementation; public #131/#134 | Независимая проверка полного runtime/docs результата | Все изменённые contracts, fixtures, distribution metadata | No findings | Отдельный агент без авторской переписки повторил root 129/129, strict 16/16, FC 3/34, feature 32/35/5, shell 2/8, parity 7/63/4 |
| eval131_shell; public #131 | Shell create/change/repeat и prerequisites | Shell skill/references | Passed | Fresh create check/build/browser 1; foundation 8; extension 2; повтор inspect/reuse с теми же hashes и без дубликатов; отсутствующие artifact/provider — INCOMPLETE без fallback |
| eval131_updated; public #131 | FC/feature create/change/repeat и prerequisites | FC/feature skills/references | Passed | Fresh staff create и change: 4 unit + feature probe + API 34 + effects 3; независимый users/update: 36 unit / 36 integration / 5 browser; repeat hashes совпали, registrations по одному, соседи сохранены; 4 missing common/root copies — INCOMPLETE |

Shell evaluation использовала отдельный порт 4189 при reuseExistingServer:false;
авторские consumers — 4187/4195. Повтор — inspect/reuse и повторные проверки,
не заявление о втором независимом LLM run. Дополнительный Svelte autofixer одного
probe сообщил timeout при пустых issues; compiler/build/browser проверки пройдены.
Подробные private logs находятся только в disposable consumers и не нужны для
чтения/применения установленных skills.

FC/feature forward evaluation использовала registry artifacts и отдельный порт
4197. Дополнительный update проверен как FC/data/public-entry use case, без
заявления о готовой update UI; browser подтверждает существующие list/create.
Derived local listing для расширенного disposable consumer не подменяет исходный
users recipe. Negative variants — inspections отдельным от автора evaluator;
FC missing-root компилируется, но integration правильно помечена INCOMPLETE.
Нет performance claim о превосходстве над baseline: baseline также исполним
при дополнительном изучении public declarations. Ни один runtime contract не
потребовал исключений или отложенных исправлений после evaluations.

## Implementation checkpoint

Реализация 4/4 — [PR #138](https://github.com/antonsmolko/gost-spec/pull/138).
Независимый runtime/docs review и forward evaluations завершены без открытых
findings. Root check 129/129; strict 16/16; quick_validate трёх skills проходит
в отдельном Python environment с PyYAML; системный Python без него не смог
загрузить validator. Main packages, manifests, каталоги и changelogs сравнены с a949007 —
без изменений; теги не создавались. Native release/installation — #134.

Документная проверка bf500aa: 14 изменённых Markdown, 96 локальных ссылок и
якорей — без ошибок; полный diff и relevant unchanged specs/recipes/issue criteria
сверены отдельно от runtime checks. Legacy to встречается только в явно
отрицательном type case. Root CI исходного implementation commit прошёл на
Node 26.0.0 и 26.11.1; финальный checkpoint commit проверяется своим CI.
Финальный follow-up того же независимого reviewer также сверил Task 4 reports,
4/4 checkpoints и ограничения: no actionable findings, 96 ссылок/якорей без ошибок.

## PR 138 review round 1

07.12.2026: прочитаны оба inline threads (hasNextPage=false), оба summary
reviews и [PR-level итог](https://github.com/antonsmolko/gost-spec/pull/138#issuecomment-7465243062)
для bf500aa; issue #131/#134 и пустые comments повторно сверены. Reviewer-confirmed
closures прошлого planning review сохраняются; новых runtime-находок нет.

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| [R1](https://github.com/antonsmolko/gost-spec/pull/138#discussion_r4818931477) | Не указан источник 15 reducer tests | design, fixture README, PR body, #131 | Fixed | Указаны committed Public API recipe, src/features/user/fc/reducer.test.ts и команда node --test dist/features/user/fc/reducer.test.js; 12 модулей заново извлечены из Markdown, tsc и 15/15 пройдены. Это не сумма API/effects probes и не private-generated staff suite |
| [R2](https://github.com/antonsmolko/gost-spec/pull/138#discussion_r4818931555) | probe:effects без ручного prerequisite шага невоспроизводим | FC fixture README | Fixed — documented alternative | Непосредственно рядом с probe:effects дан полный install --save-exact common@0.8.0 → npm ls → check/probes; нужна именно 0.8.0. Сохранён deliberate artifact-selection baseline, dependency/lock записываются в disposable consumer, не source fixture |
| [R3](https://github.com/antonsmolko/gost-spec/pull/138#issuecomment-7465243062) | Review round 1 без исторической маркировки показывает 0/4 | design | Fixed | Раздел явно помечен как planning snapshot до apply, со ссылкой на актуальный Implementation checkpoint |

Это wording/link-only уточнения существующих источников, prerequisite workflow
и истории. Runtime, dependency policy и spec contracts не меняются; отдельное
независимое review правок не требуется по AGENTS.md Review handling 6.

Проверки раунда: новый consumer из committed API recipe — tsc и reducer suite
15/15; свежая копия FC fixture по полной README-команде — common 0.8.0,
check, effects 3/3, API 34/34, локальный consumer lock создан. npm использовал
реальный offline registry cache, без workspace imports. Полный root check —
129/129, all strict — 16/16; 14 Markdown, 99 local links/anchors, 0 ошибок;
git diff --check чисто. Полный PR diff сверён, unchanged recipes/specs и bodies
#131/#134 проверены на конфликты; прежние runtime результаты не переопределены.
