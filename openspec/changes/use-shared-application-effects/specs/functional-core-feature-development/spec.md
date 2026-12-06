# Spec Delta

## ADDED Requirements

### Requirement: Published application effect composition guidance
Skill SHALL provide checked file-path examples combining published API, forwarded-action and navigation effects with custom application handlers. Examples MUST preserve pure reducers and typed action payloads, and distinguish library exports from application helpers.

#### Scenario: Compose application handlers
- **WHEN** an application needs API requests, action forwarding, navigation and a custom effect
- **THEN** the recipe supplies all required dependencies to the published composition, extends it with the custom handler and checks execution against npm artifacts
- **AND** an API-only example remains valid without inventing a partial application constructor

#### Scenario: Await a forwarded action
- **WHEN** an effect forwards an action with a typed payload
- **THEN** the example verifies dispatch and awaited completion, rejects invalid paths or payloads at type checking, and reports execution failures through the existing store boundary
- **AND** reducer tests use ready-made state factories to inspect returned state and effect descriptions without performing I/O
