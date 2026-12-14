# Spec Delta

> История #131. Первоначальная проверка передачи Error в logger относится к PR #138.
> В [#143](https://github.com/antonsmolko/gost-spec/issues/143) исходная ошибка и cause
> остаются внутри onError. Logger получает только выбранные безопасные поля.
> Порядок синхронизации: #130 → #131 (ADDED) → #143 (MODIFIED).

## ADDED Requirements

### Requirement: Application effector extension and error reporting guidance
Shell skill SHALL show how the existing single store can adopt published application effects and custom handlers with a common error reporter. The extension MUST preserve the empty foundation and use the published logger object without promising automatic sanitization or recovery.

#### Scenario: Extend the existing foundation
- **WHEN** an application adds API and navigation effects
- **THEN** a checked file-path example supplies both required dependencies and composes custom handlers on the existing store
- **AND** an empty connection still requires neither business effects nor routing

#### Scenario: Observe an execution failure
- **WHEN** an effect execution throws an Error with a cause
- **THEN** the reporter calls logger.error with the original Error and diagnostic context, preserving its cause
- **AND** the recipe distinguishes API result actions from execution failures and does not infer operation success from a resolved dispatch promise
- **AND** it documents that error messages and context are not automatically masked
