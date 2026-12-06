# Spec Delta

## ADDED Requirements

### Requirement: Application effector extension and error reporting recipe
Shell skill SHALL show how the existing single store can adopt published application effects and custom handlers with a common error reporter. The extension MUST preserve the empty foundation and use the published logger object without promising automatic sanitization or recovery.

#### Scenario: Extend the existing foundation
- **WHEN** an application adds API and navigation effects
- **THEN** a checked file-path example supplies both required dependencies and composes custom handlers on the existing store
- **AND** an empty connection still requires neither business effects nor routing, preserving factory initialization, typed dispatch, context, reset and callback capture guarantees

#### Scenario: Observe an execution failure
- **WHEN** an effect execution throws an Error with a cause
- **THEN** the reporter calls logger.error with the original Error and diagnostic context, preserving its cause
- **AND** the recipe distinguishes API result actions from execution failures and does not infer operation success from a resolved dispatch promise
- **AND** it documents that error messages and context are not automatically masked
