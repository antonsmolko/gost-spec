## ADDED Requirements

### Requirement: Validated response pipeline and client failure observation
Skill SHALL показывать опубликованный responsePipeline и сохранять подробные AppError[] до result action. Клиентский onFailure SHALL отличаться от ApiEffect.onError и store.onError; пример MUST проверяться на реальном npm common 0.5.0.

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
