# Spec Delta

## MODIFIED Requirements

### Requirement: Mapped API operation boundary
Описание конкретной API-операции SHALL использовать опубликованный common 0.8.0, response pipeline и связь DTO→domain mapper с типом успешного результата. Reducer MUST возвращать описание готового API-эффекта с callbacks в actions; общий application handler SHALL выполнять запрос и mapping до успешного callback. Data/api MUST NOT знать actions/reducers, а UI MUST NOT выполнять запрос напрямую.

#### Scenario: Receive domain data
- **WHEN** операция списка получает успешный API-ответ
- **THEN** mapper преобразует DTO в доменные данные до result action
- **AND** reducer creation не выполняет запрос или mapper; общий клиент не содержит users-модели

#### Scenario: Reject failed or malformed data
- **WHEN** запрос либо mapping завершается ошибкой или обязательные данные некорректны
- **THEN** пример сохраняет фактическую обработку ошибки опубликованного API и не создаёт ложный success action
- **AND** недоверенные данные проверяются на своей границе и не скрываются assertions/defaults

#### Scenario: Check the updated complete example
- **WHEN** the users example runs on npm common 0.8.0 / svelte 0.3.4
- **THEN** operations, factory, callbacks and root effector use current public schema/action contracts, with route metadata owned by the operation
- **AND** mapper-only, validation-only, validation-plus-mapping and DTO passthrough retain their documented result/error behavior
- **AND** type checks reject incompatible parameters and callback actions, and the complete listing matches the executed consumer files

#### Scenario: Configure requests without moving business logic
- **WHEN** the example shares client-provided headers and per-method environment guarantees
- **THEN** derived API contracts preserve other required headers/path/body; direct schema-based clients retain their original requirements
- **AND** a synchronous prepared-request hook illustrates in-place header updates and normalized pre-transport failures, including transport override and aborted signal precedence
- **AND** client failure observation, effect result actions and store execution reporting remain distinct; no request/mapping execution moves into reducers or UI
