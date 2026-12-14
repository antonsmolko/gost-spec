# Навык диагностического логирования

## Why

[#143](https://github.com/antonsmolko/gost-spec/issues/143): агенту нужен способ
оставлять полезную диагностику, явно выбирая данные для вывода в консоль.
Существующий logger выводит переданные значения без автоматического маскирования.

## What Changes

- Proposed общий стандарт безопасности логирования в core и отдельный English
  plugin/skill `gost-logging` в существующих каталогах Codex и Claude.
- Общие правила выбора сообщений/контекста и TypeScript recipes с ожидаемым
  выводом для HTTP/login, redirect/cause и всех вариантов StoreError.
- Согласование shell/feature reporter examples: исходный Error доступен onError,
  в консоль передаётся только выбранная безопасная диагностика.
- Синтетические npm fixtures и независимое сравнение поведения до/после skill.

## Capabilities

### New Capabilities

- logging-development: безопасная и полезная диагностика при разработке и review.

### Modified Capabilities

- svelte-spa-state-foundation: разделение исходной ошибки в onError и её вывода.
- state-foundation-plugin-distribution: независимая установка logging skill.

## Impact

Core standard/index/inventory/approval, новый plugin, связи с FC/shell/feature,
reporter recipes/fixtures и штатная проверка поставки. Технологические примеры
не становятся обязательной зависимостью общего стандарта. Реализация библиотек,
универсальное маскирование, auth/asc-admin migration и публикация — отдельно.
