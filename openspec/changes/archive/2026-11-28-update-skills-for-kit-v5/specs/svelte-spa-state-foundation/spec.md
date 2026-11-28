## MODIFIED Requirements

### Requirement: Explicit dependency compatibility
Skill SHALL проверять версии и public API фактических артефактов, engines и peer dependencies. Recipe SHALL указывать проверенную registry пару common 0.5.0 / svelte 0.3.1, dependency common ^0.5.0 и фактические peer/engine ranges. При недоступных артефактах или неподтверждённой совместимости skill MUST сообщать ограничение и MUST NOT заявлять успешное подключение либо заменять библиотеку своей реализацией. Обновление skill MUST NOT означать автоматический upgrade существующего приложения.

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
- **WHEN** the recipe targets common 0.5.0 and svelte 0.3.1
- **THEN** external npm consumers verify typed namespace/action dispatch with separate payloads, reactive UI and awaited result dispatch
- **AND** invalid-path reporting distinguishes its original path from execution errors carrying normalized actions
- **AND** factory/reset/context behavior and existing application behavior remain verified

#### Scenario: Connect the updated published pair
- **WHEN** recipe и disposable browser probe выполняются на common 0.5.0 / svelte 0.3.1
- **THEN** recipe указывает эту проверенную registry пару, dependency common ^0.5.0 и фактический peer/engine диапазон
- **AND** один context/store, dispatch, factory/reset и error boundaries проходят прежние проверки
- **AND** baseline fixture остаётся пустым, а результаты подключения/probe существуют только во внешней копии
