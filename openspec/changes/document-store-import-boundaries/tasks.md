# Tasks

## 1. Внешний consumer и shell recipe

- [x] 1.1 На отдельной synthetic npm fixture `fixtures/store-boundaries/` зафиксировать package/lock и ожидания доступа всех ролей: сначала RED без helper, затем подключить опубликованный helper поверх исходной matrix и получить GREEN. Проверить реальные boundary diagnostics, alias/relative imports, type-only/inline-type/mixed, совпадающие роли, missing role/entrypoint и private modules; исключить ложный GREEN от ignored/unknown/unresolved/runner failures. Написать самостоятельный shell reference с полным config, путями и install/check workflow; проверить его blocks против consumer, базовый export и Svelte re-export на config 0.6.0/config-svelte 0.6.0/boundaries 7.0.0. Runtime baseline common 0.8.0/svelte 0.3.4 не менять.

## 2. Feature integration и сохранение project policy

- [x] 2.1 Сначала добавить RED cases утраты старого store allowance, намеренного project deny, non-store layer/public API deny и source → e2e; оформить их mapping/order так, чтобы GREEN сохранял все ограничения. Добавить самостоятельный feature reference и ссылки обоих SKILL.md, роли reducer/test/middleware и повторное подключение без дублирования config/plugin/provider. Проверить позитивные и негативные cases настоящим ESLint, отсутствие broad allow/disable и parity полных blocks; без линтера shell/feature остаются работоспособными, opt-in проверка не заявляется выполненной.

## 3. Поставка документации и scope

- [x] 3.1 Обновить список references в distribution checker и проверить оба plugin trees с новыми файлами, локальными ссылками и без private/product материалов. Проверить npm packed metadata/exports и clean external consumer installation; повторная проверка не меняет config или source hashes. Подтвердить неизменность runtime fixtures, пяти npm packages, manifests/catalogs/versions/changelogs; не добавлять root ESLint dependency либо новый обязательный сетевой gate.

## 4. Итоговое независимое review

- [x] 4.1 Пройти root `npm run check`, `openspec validate --all --strict`, внешний lint consumer и документную проверку всех полных blocks/ссылок. Независимый агент без авторской переписки проверяет полный diff, unchanged docs/specs, issue criteria/dependencies и limitations; dispositions заносятся в design ledger. Отдельно выполнить skill apply/repeat на синтетическом совместимом проекте и missing-toolchain case, записать реальные evidence/ограничения. Обновить handoff/readiness/#132/#134, не выдавая readiness за release approval.

## Workflow follow-up

- Реализация начинается после review/одобрения плана отдельным PR по #132.
- Sync/archive #130/#131 и этого change — отдельное согласованное действие с проверкой порядка дельт.
- Подготовка независимых версий и публикация — #134, с отдельным одобрением точных версий/ревизии.
