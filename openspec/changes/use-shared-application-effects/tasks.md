# Tasks

> История #131. Первоначальная проверка передачи Error в logger относится к PR #138.
> В [#143](https://github.com/antonsmolko/gost-spec/issues/143) исходная ошибка и cause
> остаются внутри onError. Logger получает только выбранные безопасные поля.
> Порядок синхронизации: #130 → #131 (ADDED) → #143 (MODIFIED).

## 1. FC: общая композиция

- [x] 1.1 На внешнем npm consumer common 0.8.0 написать failing behavior checks shared/custom handlers и awaited DispatchActionEffect; обновить FC recipe/fixture, переименовать локальный helper в createApplicationEffector. Для полной композиции подключить src/app/navigation.ts с настоящим createNavigationAdapter, home→/ и инжектируемыми memory router/location; проверить вызов router через NavigateEffect, AppEffect generics, обязательные api/navigation и отрицательные action/payload type cases. Проверить GREEN, отдельный API-only вариант createApiEffector и pure reducer tests через state factories.

## 2. Feature: navigation

- [x] 2.1 Сначала зафиксировать RED проверки опубликованного target/mode/replace и навигационных границ; обновить users recipe/fixture и per-instance router bridge. На npm common 0.8.0 / svelte 0.3.4 проверить create→list с awaited публичной инициализацией, custom handlers, push/replace, assign/replace, относительный /api/auth/login и эквивалентный абсолютный target после resolution против origin, exact URL/query/hash, empty allowlist, non-HTTP/malformed targets, unknown route, rejected Promise, configuration snapshot и вызов bridge до привязки; проверить unit/integration/browser, type negatives и parity полных file-path blocks.

## 3. Shell: расширение и reporter

- [x] 3.1 Добавить RED проверку доставки исходного Error/cause/context в logger.error; обновить пример расширения shell и исполняемый consumer на той же npm-связке с общими и custom handlers. Проверить GREEN, отдельность API result/execution failures и сохранение empty foundation, factory/reset/context/typed dispatch/callback capture checks; сверить recipe с исполняемыми файлами.

## 4. Сквозная проверка

- [x] 4.1 Пройти независимые skill create/change/repeat и missing prerequisite evaluations, npm artifact/type/runtime проверки трёх consumers, полный npm run check, openspec validate --all --strict, ссылки/якоря и полный diff. Получить независимое review всех изменённых контрактов, закрыть findings в ledger, обновить #131/#134 и таблицу статусов; подтвердить неизменность версий/manifests/tags и отсутствие заявлений о выпуске или готовой router/reset middleware.

## Workflow follow-up

- После отдельного разрешения синхронизировать и архивировать сначала update-skills-for-kit-v8, затем этот change.
- Выпуск после #132/#133 — отдельная задача #134 с отдельным разрешением публикации.
