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

## Candidate verification

Проверена GitHub-ветка feature/gost-spec-134-skill-release, фактический HEAD
обоих клонов `06932ab8865318957b4c1f37b73c082c67503020`. Состав сверялся
через git archive этой ревизии и diff -r с установленными файлами. Повторный
проход выполнен с теми же регистрациями. В каждой из двух независимых
временных HOME использовался собственный CODEX_HOME или CLAUDE_CONFIG_DIR.

| Plugin | Files | Git tree |
| --- | ---: | --- |
| gost-feature | 10 | `c83f5a50d4a22bf910d549756058272e1aae80a9` |
| gost-functional-core | 9 | `d5f1ac97ed49e409017ab09f1824f2ac29695766` |
| gost-logging | 9 | `48cb869214ef2337fbe1402eae352ba6c5b6a4a8` |
| gost-svelte-shell | 10 | `86c14bbcbd721efc4b3a6a831cacb9607e328ea9` |
| gost-view-presenter | 8 | `cddd04716be3fa1df3c122fbad37aa3dff4b00dd` |

Codex 0.177.4: plugin marketplace add с --ref, plugin add дважды, plugin list
--json и app-server skills/list. Claude Code 2.1.308: plugin marketplace add
с #ref, plugin install дважды, plugin list --json и plugin details. Оба видят
пять активных плагинов нужных версий, по одному skill. Все 20 сравнений
(184 файла с учётом повторов) прошли. Содержимое skills, fixtures, каталогов
и npm packages идентично 5cb6dd1. Отсутствие всех пяти тегов проверено до PR.
Установка кандидата не подтверждает установку с ещё не созданных тегов.

Внешние проверки [#142](../align-skill-example-spacing/design.md#repeat-verification-on-38736e8)
проведены на тех же skills и fixtures перед merge #142. В подготовке первый
root check обнаружил в тесте старое ожидание версии presenter 0.1.2. После
согласования с 0.1.3 пройдены 131/131, strict 20/20. INFO у #143 касается
порядка последующей синхронизации #130 → #131 → #143.

## Review ledger

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| review134 — private input, not a public basis, [#134](https://github.com/antonsmolko/gost-spec/issues/134) | Состав, версии, содержимое и результаты проверки | [PR #146](https://github.com/antonsmolko/gost-spec/pull/146) | No findings | Независимый reviewer без переписки автора проверил diff, оба HEAD, discovery, tree IDs и 92 файла двух итоговых cache. Отдельные копии после первого прохода не сохранялись |

## Published release

15.12.2026 [PR #146](https://github.com/antonsmolko/gost-spec/pull/146)
вмержен в [main 86b1133](https://github.com/antonsmolko/gost-spec/commit/86b1133f0ad85a8c7b0500a3e503ce1492be1601).
Владелец разрешил merge и публикацию проверенного состава одной командой до
появления merge SHA (private input, not a public basis). Публичный scope —
[#134](https://github.com/antonsmolko/gost-spec/issues/134). Повторного ответа
владельца с новым SHA не было. Перед публикацией проверено полное совпадение
дерева с 2b4dd5c и обоих каталогов и плагинов с кандидатом 06932ab.

Все пять имён отсутствовали локально и в origin. Аннотированные теги отправлены
атомарно. У всех remote peeled SHA равен `86b1133f0ad85a8c7b0500a3e503ce1492be1601`.

| Tag | Remote tag object |
| --- | --- |
| gost-functional-core-v0.5.0 | `48de65379853df9cdff56bdab5b87d299116382e` |
| gost-svelte-shell-v0.6.0 | `e0ee0980067c562a079e377d38e3919daf85ccf0` |
| gost-feature-v0.4.0 | `2119de1290a1f1503ed8fa2851afc9c5d54e97aa` |
| gost-view-presenter-v0.1.3 | `ff05baeb20589168d4cd942c95e2d87c0b29c38b` |
| gost-logging-v0.1.0 | `36ca1424f68d06eb642ce9eef49cb4d90d5fa9fc` |

Каждый тег зарегистрирован из GitHub в отдельном чистом профиле Codex 0.177.4
и Claude Code 2.1.308 по [инструкции](../../../docs/plugin-releases.md#install-the-current-release).
Проверены сохранённый ref, HEAD клона, установка и повтор всех пяти plugins,
версии, один активный skill на plugin через skills/list или plugin details.
Сравнение с git archive после каждого прохода охватило 100 деревьев плагинов
и 920 файлов в 10 успешных профилях. Пустая .in_use Claude допускалась отдельно.
Для Codex с тегом presenter повторили проверку в новом профиле после сброса соединения GitHub при клонировании.
Модель не запускалась, настройки пользователя и asc-admin не менялись.
Релиз не публикует npm-пакеты и не утверждает proposed стандарты.

В #134 и #143 обновлены статусы доставки. Итоговый отчёт проверен отдельно
от runtime. Root 131/131, strict 20/20 с прежним INFO для #143.

## Release report review

| Source | Finding | Affected files/issues | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| verifyreport134 — private input, not a public basis, [#134](https://github.com/antonsmolko/gost-spec/issues/134) | Отметка задачи 3 подразумевала отдельное согласование SHA | tasks.md, #134 | Corrected | Факт публикации отделён от незавершённого подтверждения SHA. Согласование до публикации пропущено |
| verifyreport134 — private input, not a public basis, [#134](https://github.com/antonsmolko/gost-spec/issues/134) | Первая попытка Codex presenter завершилась сбросом соединения | design.md | Fixed | Указан сбой clone и повтор в новом профиле |

Независимо проверены пять тегов, десять регистраций и все 460 оставшихся файлов.
Копии первого прохода не сохранялись, проверка выполнялась сразу после установки.
