# Spec Delta

## MODIFIED Requirements

### Requirement: Application effector extension and error reporting guidance
Shell skill SHALL show how the existing single store can adopt published application effects and custom handlers with a common error reporter. The extension MUST preserve the empty foundation, retain the original failure at onError and use the published logger object with an explicitly selected safe output projection, without promising automatic sanitization or recovery.

#### Scenario: Extend the existing foundation
- **WHEN** an application adds API and navigation effects
- **THEN** a checked file-path example supplies both required dependencies and composes custom handlers on the existing store
- **AND** an empty connection still requires neither business effects nor routing

#### Scenario: Observe an execution failure
- **WHEN** an effect execution throws an Error with a cause
- **THEN** onError receives the original Error and diagnostic context, preserving its cause internally; the reporter outputs only deliberately selected safe fields
- **AND** arbitrary Error message/name/stack/cause and raw failure/context do not reach the console
- **AND** the recipe distinguishes API result actions from execution failures and does not infer operation success from a resolved dispatch promise
- **AND** it documents that error messages and context are not automatically masked
