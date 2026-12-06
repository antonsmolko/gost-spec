# Общие эффекты приложения

## Why

[#131](https://github.com/antonsmolko/gost-spec/issues/131): common 0.8.0 уже
поставляет AppEffect, общий effector и navigation adapter. В примерах остаются
локальный NavigateEffect с полем to и ручное исполнение — агенту нужен цельный
пример использования опубликованного контракта.

## What Changes

- FC/feature recipes: общая композиция API, dispatch-action, navigation и
  пользовательских обработчиков на уровне приложения.
- Users example: переход после создания через target/mode/replace и повторная
  загрузка списка через публичный entrypoint приложения.
- Проверяемые router/document ветви, точный URL allowlist, awaited completion
  и общий error reporter с актуальным logger.error.
- Shell: пример расширения композиции без изменения пустого подключения.

## Capabilities

### New Capabilities

Нет.

### Modified Capabilities

- functional-core-feature-development: опубликованная композиция общих эффектов.
- modular-feature-development: typed navigation между независимыми сценариями.
- svelte-spa-state-foundation: подключение общего effector и reporter при расширении.

## Impact

Три skills/references и внешние npm fixtures поверх #130. Версии/выпуск — #134;
router/guards/reset timing — отдельные работы. Нормативные пакеты, presenter,
gost-kit runtime и приложения потребителей не меняются.
