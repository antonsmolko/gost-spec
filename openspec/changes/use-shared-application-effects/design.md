# Design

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
   createAppEffector переименовываем, например в createApplicationEffector,
   чтобы не смешивать его с экспортом библиотеки. Альтернатива — сохранить
   ручные API/navigation handlers — оставила бы расходящиеся контракты.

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
   допускает только HTTP(S) и точное совпадение нормализованного полного URL:
   query/hash значимы, пустой/отсутствующий allowlist запрещает даже same-origin.
   Проверяем assign/replace, относительные URL, invalid target, снимок политики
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

## Planning verification

06.12.2026: прочитаны body/comments #131/#134 (комментариев нет), merged PR #136
и закрытая #130. Сверены main specs, completed #130 delta, текущие три recipes,
fixtures и pinned upstream exports/example. Конфликтов с действующими гарантиями
не найдено; реализация и её runtime проверки остаются 0/4.

Проверки planning diff: npm run check — 129/129; openspec validate --all --strict —
16/16; восемь затронутых Markdown, 80 локальных ссылок/якорей — без ошибок;
git diff --check — чисто. Это проверка текущего дерева, не evidence реализации #131.
