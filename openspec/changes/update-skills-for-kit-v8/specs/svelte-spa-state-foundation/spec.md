# Spec Delta

## MODIFIED Requirements

### Requirement: Explicit dependency compatibility
Skill SHALL проверять версии и public API фактических артефактов, engines и peer dependencies. Recipe SHALL указывать проверенную registry пару common 0.8.0 / svelte 0.3.4, dependency common ^0.8.0 и фактические peer/engine ranges. При недоступных артефактах или неподтверждённой совместимости skill MUST сообщать ограничение и MUST NOT заявлять успешное подключение либо заменять библиотеку своей реализацией. Обновление skill MUST NOT означать автоматический upgrade существующего приложения.

#### Scenario: Unavailable package
- **WHEN** требуемый пакет отсутствует в доступном источнике установки
- **THEN** агент сообщает, какой артефакт необходим, и не использует неподтверждённую команду установки как доказательство успеха

#### Scenario: Verify a published pair
- **WHEN** рецепт обозначает опубликованную связку как проверенную
- **THEN** evidence содержит версии, источник и идентичность реально установленных пакетов, среду и результаты проверок
- **AND** одних registry metadata или локального workspace недостаточно

#### Scenario: Incompatible consumer environment
- **WHEN** среда потребителя не удовлетворяет engines либо peer range выбранной связки
- **THEN** skill сообщает конкретную несовместимость и оставляет зависимое подключение incomplete
- **AND** не обновляет среду потребителя молча

#### Scenario: Verify the published typed dispatch pair
- **WHEN** the recipe targets common 0.8.0 and svelte 0.3.4
- **THEN** external npm consumers verify typed namespace/action dispatch with separate payloads, reactive UI and awaited result dispatch
- **AND** invalid-path reporting distinguishes its original path from execution errors carrying normalized actions
- **AND** factory/reset/context behavior and existing application behavior remain verified

#### Scenario: Connect the updated published pair
- **WHEN** recipe и disposable browser probe выполняются на common 0.8.0 / svelte 0.3.4
- **THEN** recipe указывает эту проверенную registry пару, dependency common ^0.8.0 и фактический peer/engine диапазон
- **AND** один context/store, dispatch, factory/reset и error boundaries проходят прежние проверки
- **AND** baseline fixture остаётся пустым, а результаты подключения/probe существуют только во внешней копии

### Requirement: Factory initialization and explicit reset
Для совместимого опубликованного API skill SHALL подключать store с фабрикой свежих начальных данных и описывать явный полный reset либо reset с исключениями корневых scopes. Reset MUST сохранять идентичность store/dispatch и реактивно заменять состояние по контракту пакета. Skill MUST различать исходную ошибку создания, ошибки reset и dispatch, не связывая reset автоматически с маршрутизацией.

#### Scenario: Reset observable state
- **WHEN** два потребителя одного store наблюдают явный reset
- **THEN** оба отображают свежие значения сбрасываемых scopes
- **AND** исключённый существующий scope сохраняет значение и ссылку, а другой экземпляр приложения не меняется

#### Scenario: Fresh initial data
- **WHEN** создаются два store или выполняются последовательные resets
- **THEN** фабрика создаёт новые вложенные defaults без общего mutable состояния
- **AND** вся фабрика вызывается один раз на reset, включая reset с исключениями

#### Scenario: Report errors by execution boundary
- **WHEN** фабрика при первоначальном создании бросает исключение либо ошибка возникает при reset или dispatch
- **THEN** инструкция и проверки различают исходное исключение создания и события общего error reporter по фактическому API
- **AND** ошибка фабрики reset не меняет текущее состояние; API error callback, возвращающий action, не выдаётся за store reporter

#### Scenario: Capture configuration callbacks per store
- **WHEN** initState, reducer, effector or onError fields are replaced on the source configuration after a store is created
- **THEN** the existing store retains all four originally captured callbacks for dispatch/reset and their errors
- **AND** a later store reads the replacement callbacks once at its own creation
- **AND** the recipe does not promise live configuration rebinding or methods called with the configuration as this
