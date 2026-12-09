# Tasks

## 1. Inventory и проверенная библиотечная политика

- [x] 1.1 Зафиксировать block/file inventory четырёх skills и fixture counterparts с проверяемыми путями/строками и статусом каждого TS/JS/Svelte fragment, включая исключения с причиной. На npm config/config-svelte 0.6.0 проверить только опубликованный spacing rule через supported ESLint API, TS/JS и Svelte instance/module/function scopes; реальные нарушения записать как RED либо честно отметить отсутствие нарушений. Проверить separate synthetic negative, comments/directives, variable groups и CRLF (три TS/JS failures согласованно вынесены в gost-kit #93, LF corpus проверяется полностью); не вводить root lint dependency, custom rule/formatter или новые spec contracts.

## 2. Согласованный autofix примеров

- [x] 2.1 Применить только библиотечные spacing fixes к затронутым examples и соответствующим fixture files, сохранив полный mapping и согласованность listings, включая два store-boundaries references. Подтвердить только изменения пустых строк, неизменность смысла строк/templates/comments/directives/markup, GREEN по spacing и byte-identical второй fix. Выполнить применимые прежние type/parity/behavior проверки затронутых fixtures; не менять presenter purity, runtime baseline, dependency manifests или архивные примеры.

## 3. Итоговое review и evidence

- [x] 3.1 Пройти root check, OpenSpec strict, links/anchors и полный diff audit отдельно от runtime checks; записать покрытие, команды/версии/artifacts, исключения и реально выполненные suites без присвоения старых результатов. Передать полный результат независимому reviewer без авторской переписки; все dispositions внести в design ledger. Синхронизировать #133/#134 и handoff/readiness, сохранив выпуск/версии и release approval отдельной задачей.

## Workflow follow-up

- Implementation — отдельный PR после review/одобрения этого плана.
- Sync/archive завершённых changes и выпуск #134 выполняются отдельно; этот change не является release approval.
