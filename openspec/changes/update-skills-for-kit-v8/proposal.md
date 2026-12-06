# Совместимость skills с common 0.8 / svelte 0.3.4

## Why

[#130](https://github.com/antonsmolko/gost-spec/issues/130): актуальные recipes
используют удалённые API common 0.5.0. Нужны согласованные инструкции и
исполняемые примеры на опубликованных common 0.8.0 / svelte 0.3.4.

## What Changes

- FC/feature: define.operation, responsePipeline.map и schema/action-типы
  эффектов вместо root operation union; сохранение validation/error boundaries.
- Проверяемые примеры типизированных операций с client config и
  предоставленными/environment headers; синхронный onRequest получает
  сериализованный Request перед выбранным fetch.
- Shell: новый compatibility baseline и захват четырёх callbacks StoreConfig;
  внешние проверки прежних context, dispatch, factory/reset и ошибок.
- Согласованные recipes, fixtures, требования и таблица статусов.

## Capabilities

### New Capabilities

Нет.

### Modified Capabilities

- functional-core-feature-development: публичный API операций, клиентская
  конфигурация и request hook с проверкой типов и границ ошибок.
- modular-feature-development: тот же контракт в цельном users-примере.
- svelte-spa-state-foundation: опубликованная связка и captured callbacks.

## Impact

Три skills/references, их synthetic consumers и документация совместимости.
Обновление примеров требует нового API common, но не обновляет приложения
потребителей автоматически. Общие navigation effects — #131, import policies —
#132, statement spacing — #133, версии/выпуск — #134, миграция входа — #122.
Эти результаты, presenter и пять нормативных npm-пакетов не входят в #130.
