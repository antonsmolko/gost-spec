## ADDED Requirements

### Requirement: Optional role-based store import checks
Если проект применяет проверку границ store, skill SHALL использовать существующую библиотечную политику и реальные роли проекта без расширения публичной поверхности store ради фичи. Рецепт MUST оставаться необязательным и не создавать отдельный feature store или локальную копию root-store контракта для обхода архитектурных границ.

#### Scenario: Check feature consumers
- **WHEN** проверяются потребители store в модульной фиче
- **THEN** business component использует только public context API; middleware импортирует только публичный тип существующего root store
- **AND** reducer импортирует только root FC types; reducer test может также использовать объявленную фабрику root state, без доступа к bootstrap/provider
- **AND** composition root получает только явно объявленные entrypoints; shared/UI-kit и обычные tests не получают store access автоматически

#### Scenario: Keep strict import boundaries
- **WHEN** consumer проверяет alias/relative и runtime/type-only imports
- **THEN** фактический import kind проверяется опубликованным peer; inline-type и mixed imports не выдаются за разрешённый type-only import без проверки
- **AND** пересекающиеся роли, пропущенная роль/entrypoint, private store imports, прежние non-store запреты и source → e2e проверяются отдельно
- **AND** пример не добавляет широких разрешений или локальных отключений для получения зелёного результата

#### Scenario: Reuse the optional setup
- **WHEN** skill повторно применяется к фиче с корректной политикой store
- **THEN** существующая регистрация plugin и матрица переиспользуются без второго rule/config block или нового provider
- **AND** без согласия на lint changes фича сохраняет существующие проверки, а отсутствие optional evidence сообщается явно
