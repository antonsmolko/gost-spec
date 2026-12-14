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

Текущие inputs используют LF. Synthetic TS/JS CRLF failures по решению владельца
вынесены в [gost-kit #93](https://github.com/antonsmolko/gost-kit/issues/93);
[согласованное исключение](design.md#owner-approved-crlf-follow-up) сохраняет их
явными failures и не ослабляет preservation проверку реальных examples.

## Capabilities

### New Capabilities

Нет.

### Modified Capabilities

Нет: форматирование не меняет потребительский контракт. `skip_specs: true`.

## Impact

Только затронутые примеры и их fixture counterparts. Нет новых root lint dependencies,
custom formatter/rule, бизнес-логики, runtime API или обязательного ESLint для потребителя.
Пять нормативных npm packages и версии/manifests/catalogs не меняются; выпуск — #134.
