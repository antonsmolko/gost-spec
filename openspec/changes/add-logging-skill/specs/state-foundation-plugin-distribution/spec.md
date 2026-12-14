# Spec Delta

## ADDED Requirements

### Requirement: Independent logging skill delivery
Маркетплейс SHALL предоставлять отдельный независимо версионируемый gost-logging plugin с общим skill tree для Codex и Claude. Инструкции MUST читаться со всеми локальными references без соседних плагинов или исходного checkout. Установка MUST NOT запускать skill, менять приложение или считаться публикацией без release approval.

#### Scenario: Discover the logging skill
- **WHEN** проверенный candidate snapshot устанавливается в чистые профили обоих харнесов
- **THEN** каждый обнаруживает один gost-logging skill с согласованными manifests/version и доступными references
- **AND** установка других plugins не требуется для чтения общих правил и TypeScript examples
- **AND** отсутствие native evidence в одном харнесе оставляет delivery readiness incomplete

#### Scenario: Read a related skill
- **WHEN** пользователь читает FC/shell/feature инструкции о логировании
- **THEN** он получает контекстную связь с logging skill и самодостаточное объяснение применимой границы данных
- **AND** отсутствие соседнего plugin не создаёт битую локальную ссылку и не разрешает изобретать библиотечный API
