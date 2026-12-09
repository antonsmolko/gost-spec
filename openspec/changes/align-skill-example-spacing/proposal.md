# Оформление примеров skills

## Why

[#133](https://github.com/antonsmolko/gost-spec/issues/133): примеры четырёх skills
должны соответствовать опубликованному statement spacing и оставаться согласованными
с исполняемыми fixtures. ESLint здесь проверяет примеры, не внедряется во весь gost-spec.

## What Changes

- Проверить TS/JS/Svelte code blocks четырёх skills и соответствующие fixture files;
  исправить только пропущенные пустые строки по библиотечной политике.
- Использовать config/config-svelte 0.6.0, включая верхний уровень instance/module
  script. Убрать из issue устаревшее утверждение об открытом ограничении #82.
- Проверить повторный autofix, parity и прежнее поведение; сохранить комментарии,
  directives, markup и содержание кода.

## Capabilities

### New Capabilities

Нет.

### Modified Capabilities

Нет: форматирование не меняет потребительский контракт. `skip_specs: true`.

## Impact

Только затронутые примеры и их fixture counterparts. Нет новых root lint dependencies,
custom formatter/rule, бизнес-логики, runtime API или обязательного ESLint для потребителя.
Пять нормативных npm packages и версии/manifests/catalogs не меняются; выпуск — #134.
