# Tasks

## 1. API и согласованные примеры

- [x] 1.1 Зафиксировать точные npm artifacts common 0.8.0 / svelte 0.3.4, exports и ограничения среды во внешних consumers; получить RED для старого API/новых контрактов до изменения примеров, записать команды и причины отказа.
- [x] 1.2 Обновить FC skill/recipe и checks на define.operation, responsePipeline.map и schema/action-типы; проверить параметры, mapped/awaited callbacks, operation metadata, четыре response mode и прежние failure boundaries через check, probe и probe:api.
- [x] 1.3 Дополнить FC recipe/consumer примерами shared config и onRequest; пройти positive/negative types для headers/path/body и обоих constructors, runtime hook/override/throw/abort/observer cases; документировать environment guarantee и границу #122.
- [x] 1.4 Обновить modular-feature skill/recipe, users listing, dependencies/lockfile и consumer по тому же API/config/hook контракту; пройти types, factory reducer/presenter unit, integration/import/parity и browser checks с сохранением create → list и соседних slices.

## 2. Совместимость и итоговые gates

- [x] 2.1 Обновить shell compatibility notes/recipe и проверить во внешней копии пустого baseline подключение новой пары: capture всех четырёх callbacks, один context/store, typed dispatch, factory/reset/exclusions/errors и legacy UI; предъявить types/build/browser evidence без изменений baseline source.
- [ ] 2.2 Согласовать дельты и текущие compatibility/checkpoints, выполнить независимые skill application/change/repeat evaluations, полный npm run check, strict validation, аудит ссылок/удалённых API/полного diff и независимое review; представить один implementation PR без смены версий или публикации.

## Workflow follow-up

- После реализации и отдельного разрешения синхронизировать main specs и архивировать change.
- #131–#133 выполняются отдельно; #134 назначает версии и готовит выпуск.
