# Проверка границ доступа к store

## Why

[#132](https://github.com/antonsmolko/gost-spec/issues/132): skills описывают один
store и публичный context, но не показывают проверяемое подключение опубликованной
политики импортов. Нужен opt-in рецепт, сохраняющий архитектуру проекта.

## What Changes

- Shell и feature получают связанный рецепт подключения библиотечной политики
  к существующему ESLint без копирования её реализации.
- Роли компонентов, middleware, reducers, reducer tests и composition roots
  сопоставляются реальным путям и узким entrypoints единого store.
- Внешний синтетический consumer проверяет допустимые и запрещённые импорты,
  type-only синтаксис, пропущенные роли и приоритет проектных ограничений.
- Отсутствие ESLint или согласия на его изменение оставляет этот рецепт
  неприменённым, не делает исправное подключение shell incomplete.

## Capabilities

### New Capabilities

Нет.

### Modified Capabilities

- svelte-spa-state-foundation: необязательная проверка доступа к store по ролям.
- modular-feature-development: применение той же политики без обхода публичных границ.

## Impact

Два skills/references, отдельный внешний consumer и его инструкции проверки.
Пять нормативных npm-пакетов, runtime gost-kit, бизнес-фичи и приложения
потребителей не меняются. Версии, manifests, каталоги, archive/sync и выпуск
не входят; подготовка выпуска остаётся в #134.
