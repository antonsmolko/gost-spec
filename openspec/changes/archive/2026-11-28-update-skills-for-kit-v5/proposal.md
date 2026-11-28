# Совместимость skills с common 0.5 / svelte 0.3.1

## Why

[#123](https://github.com/antonsmolko/gost-spec/issues/123) обновляет проверенную
связку и примеры FC/API: подробные ошибки валидации ответа должны доходить до
result actions и UI с сохранением путей.

## What Changes

- FC и feature recipes: responsePipeline, appErrors и границы onFailure/onError.
- Fixtures и shell compatibility notes: npm common 0.5.0 / svelte 0.3.1,
  реальные type/unit/integration/browser проверки и согласованные листинги.
- Многострочные объекты в изменённых примерах; статусы и evidence.

## Capabilities

### New Capabilities

Нет.

### Modified Capabilities

- functional-core-feature-development: валидация response и наблюдение client failures.
- modular-feature-development: path-aware validation errors до UI с примером.
- svelte-spa-state-foundation: проверенная совместимость опубликованной пары.

## Impact

Три существующих skills/references и внешние синтетические consumers. API gost-kit,
asc-admin, Yup, auth #122, навигация, CI wiring и версии/выпуск plugins не меняются.
