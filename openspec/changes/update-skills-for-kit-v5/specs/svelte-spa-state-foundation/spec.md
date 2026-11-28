## ADDED Requirements

### Requirement: Published common 0.5 and shell 0.3.1 compatibility
Recipe SHALL указывать проверенную registry пару common 0.5.0 / svelte 0.3.1, dependency common ^0.5.0 и фактический peer/engine диапазон. Обновление skill MUST NOT означать автоматический upgrade существующего приложения.

#### Scenario: Connect the updated published pair
- **WHEN** recipe и disposable browser probe выполняются на common 0.5.0 / svelte 0.3.1
- **THEN** один context/store, dispatch, factory/reset и error boundaries проходят прежние проверки
- **AND** baseline fixture остаётся пустым, а результаты подключения/probe существуют только во внешней копии
