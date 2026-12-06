# Spec Delta

## MODIFIED Requirements

### Requirement: Mapped API operation guidance
Для опубликованного common 0.8.0 skill SHALL показывать описание операции через define.operation, response pipeline, чистое создание эффекта reducer и исполнение общим effector приложения с типами schema/actions. Успешный callback MUST получать результат mapper; ошибка MUST преобразовываться в action по фактическому контракту пакета. Примеры SHALL проверять типы и выполнение нескольких операций, сохраняя разделение reducer unit и app integration tests.

#### Scenario: Domain result from an API operation
- **WHEN** опубликованный API поддерживает операцию с mapper
- **THEN** reducer возвращает описание эффекта без выполнения mapper или запроса
- **AND** общий обработчик выполняет запрос и преобразование, затем dispatch-ит action с доменной моделью

#### Scenario: Failed request or mapping
- **WHEN** запрос либо mapper завершается ошибкой
- **THEN** проверка подтверждает error action и фактическую категорию ошибки без ложного success action
- **AND** исключения callbacks/dispatch различаются с ошибками запроса или mapper

#### Scenario: Multiple response types
- **WHEN** root effect объединяет операции с разными ответами
- **THEN** проверки типов сохраняют связь операции, параметров, результата mapper и result actions
- **AND** несовместимость не скрывается any, assertions или частными imports

#### Scenario: Check current operation and effect contracts
- **WHEN** examples declare multiple operations with different DTO and mapped responses
- **THEN** effect creation validates each operation's parameters and awaited callback result, while the root effect validates returned dispatch actions through the public schema/action contract
- **AND** method/url are read from the operation; no duplicated top-level route metadata or removed operation-union API is taught
- **AND** concrete factory output is tested without hiding callback correlation errors with casts

### Requirement: Typed dispatch and reducer payload guidance
The skill SHALL distinguish external dispatch inputs from internal reducer inputs for the selected published API. Ordinary application calls SHALL prefer namespace/action paths with a separate payload. API callbacks SHALL return DispatchAction-compatible objects; reducers SHALL read action.payload. Namespace/action/payload relationships SHALL derive from public action contracts rather than a manual registry.

#### Scenario: Dispatch a typed intent and API result
- **WHEN** a business operation uses the published common 0.8.0 dispatch contract
- **THEN** ordinary calls use dispatch(path, payload), API callbacks return { action: path, payload }, and the existing application effector dispatches their results
- **AND** reducers read action.payload and remain pure state/action to state/effects transitions

#### Scenario: Preserve payload and namespace constraints
- **WHEN** examples are checked against the public declarations
- **THEN** required payload omission, wrong payload types and invalid namespace/action pairs fail type checks in both call forms
- **AND** root paths are explicit, no-data and all-optional object payloads may be omitted, and primitive/array payload types remain intact

#### Scenario: Report an invalid runtime path
- **WHEN** untyped external input contains an invalid path
- **THEN** the existing onError receives the original path under kind dispatch without a normalized action
- **AND** state/effect execution is not claimed successful merely because the returned dispatch promise resolves

### Requirement: Validated response pipeline and client failure observation
Skill SHALL показывать опубликованный responsePipeline и сохранять подробные AppError[] до result action. Клиентский onFailure SHALL отличаться от ApiEffect.onError и store.onError; пример MUST проверяться на реальном npm common 0.8.0.

#### Scenario: Validate before mapping
- **WHEN** успешный HTTP-ответ не проходит validator
- **THEN** mapper и success не выполняются, effect error callback получает исходные code/message/path с kind contract
- **AND** client observer не вызывается для этой pipeline failure

#### Scenario: Preserve compatible mapping modes
- **WHEN** проверяются mapper-only, validation-only и validation-plus-mapping операции
- **THEN** тип success и runtime результат сохраняют соответствующий DTO или mapped data
- **AND** исключение pipeline использует опубликованный contract/defaultError путь, а HTTP/transport failure пропускает pipeline

#### Scenario: Observe normalized request failure
- **WHEN** клиент нормализует HTTP/network/contract/aborted failure
- **THEN** синхронный observer вызывается один раз, effect callback продолжает возвращать result action
- **AND** исключение observer не подменяет ApiResult; mapErrors и execution exceptions имеют прежние отдельные границы

#### Scenario: Use current mapping and identity modes
- **WHEN** mapper-only and untransformed DTO examples target common 0.8.0
- **THEN** mapping uses the published response pipeline and omitting response preserves the DTO
- **AND** removed standalone mapResponse and defineApiOperation are absent from current executable instructions

## ADDED Requirements

### Requirement: Shared request configuration guidance
Skill SHALL provide checked file-path examples of the published shared client configuration and its derived schema. Examples MUST distinguish client-provided headers from environment guarantees and preserve remaining required request parameters. The original constructor MUST retain its original schema requirements.

#### Scenario: Configure provided and environment headers
- **WHEN** a schema requires headers, a path parameter and a request body
- **THEN** configured headers may be omitted by callers, environment headers are declared per method without being injected by the client, and other required inputs remain checked
- **AND** configuration matches header names case-insensitively; an incompatible configured value leaves the schema header required, so omitting it fails request type checks; explicit request keys retain schema spelling
- **AND** operations, effects and client share the configuration-derived schema through public exports

#### Scenario: Retain the original client contract
- **WHEN** the original schema-based constructor is used without shared configuration
- **THEN** type checks still require all schema-required headers and other request inputs
- **AND** no automatic dependency upgrade, runtime header validation or browser environment guarantee is inferred from type checking

### Requirement: Prepared request hook guidance
Skill SHALL provide checked examples of the synchronous prepared-request hook on the selected published client. Examples MUST preserve its transport and error boundaries and MUST NOT describe it as deferred body construction, secret masking or an authorization workflow.

#### Scenario: Inspect and update the prepared request
- **WHEN** either supported client constructor executes a request, including a per-request transport override
- **THEN** the hook observes the serialized URL/body/signal and merged headers immediately before the selected transport and may mutate headers in place
- **AND** async hooks and replacement Request returns are rejected by type checks

#### Scenario: Normalize a hook exception
- **WHEN** the hook throws before transport
- **THEN** transport does not run, an ordinary Error follows the network failure path and an aborted signal retains its precedence
- **AND** the existing client observer receives the normalized failure once without a new failure kind; effect error handling remains distinct
