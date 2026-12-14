# Подготовка выпуска для common 0.8 и logging

[Scope #134](https://github.com/antonsmolko/gost-spec/issues/134).
База main `5cb6dd1c048569e79639deac3cb88632e6af4591` включает #145 и #142.
Сравнение с предыдущим выпуском `203a68f3ebe0e1cabc10626addf16503a0c70310`.
План и подготовка идут в одном PR. Публикация и итоговый отчёт отдельно.

## Versions

| Plugin | Было | Кандидат | Основание |
| --- | --- | --- | --- |
| gost-functional-core | 0.4.0 | 0.5.0 | Операции, параметры запроса, общие эффекты и разделение API и инфраструктурных ошибок |
| gost-svelte-shell | 0.5.0 | 0.6.0 | Общий effector, выбор полей для logger и проверка импортов |
| gost-feature | 0.3.0 | 0.4.0 | Навигация, операции, безопасный reporter и границы store |
| gost-view-presenter | 0.1.2 | 0.1.3 | Только интервалы между statements в примере |
| gost-logging | — | 0.1.0 | Первая поставка отдельного skill |

Новые рецепты получают minor, оформление patch. FC, feature и shell используют
common 0.8.0, Svelte binding 0.3.4 там, где он нужен. Опциональные профили
config/config-svelte 0.6.0. Logging проверен с common 0.9.0 и 0.8.0.
Presenter сохраняет Svelte 5 и не требует FC. Исторический снимок сохраняет
common 0.5.0 / svelte 0.3.1. Установка не обновляет приложение.

## Delivery

Используем существующий [runbook](../../../docs/plugin-releases.md#maintainer-release-checklist),
[Codex](https://developers.openai.com/plugins/build/plugins),
[Claude](https://code.claude.com/docs/en/plugin-marketplaces) и
[пример каталога](https://github.com/anthropics/claude-plugins-official/blob/main/.claude-plugin/marketplace.json).
Пять локальных записей в каждом каталоге выбирают одни и те же файлы.
Проверить фактический Git HEAD источника, версии, одну активную команду каждого
skill и все файлы после повторной установки в чистых профилях. Пропущенный
артефакт, неверная версия, несовпадение байтов или отсутствие native evidence
оставляют проверку незавершённой. Пустая служебная директория Claude .in_use
не содержит файлов плагина. Личные профили не используются.

Теги вида `<plugin>-v<version>` допустимы только после согласования точного main.
Каждый тег требует отдельного чистого профиля каждого харнеса. При сбое фиксируем
фактическую поставку, тег не перемещаем. Для отката выбираем предыдущий тег
gost-feature-v0.3.0. В нём нет logging. Переход не изменяет runtime приложения.

## GitHub issue edits

#133 закрыта после merge #142, ссылка на ledger актуализирована. В #134 и #143
зафиксировано решение о совместном выпуске. Версии и публикация npm-пакетов,
принятие CORE-SECURITY-002, #122 и исправление CRLF в gost-kit #93 вне выпуска.
