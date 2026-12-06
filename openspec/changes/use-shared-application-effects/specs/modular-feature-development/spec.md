# Spec Delta

## ADDED Requirements

### Requirement: Shared application navigation guidance
Skill SHALL demonstrate published typed navigation between independent scenarios, using application-owned routing dependencies and public scenario entrypoints. Navigation examples MUST distinguish router and document modes, awaited completion, URL admission policy and execution failure reporting.

#### Scenario: Create then reload the list
- **WHEN** creating a user succeeds
- **THEN** the example navigates to the list and awaits fresh initialization through its public entrypoint without create importing list internals
- **AND** target, mode and replace use the published effect contract; concurrent effects are not presented as an ordered sequence

#### Scenario: Admit a document target
- **WHEN** a document navigation is requested
- **THEN** an absolute or relative target is resolved against location.origin and admitted only if the resulting HTTP(S) URL exactly matches a normalized configured URL, with query and hash significant
- **AND** an empty or omitted allowlist denies even same-origin targets; assign and replace are checked separately without claiming HTTP redirect-chain validation

#### Scenario: Report navigation boundary failures
- **WHEN** configuration contains a malformed URL, or execution receives an unknown router target, forbidden document target or rejected router promise
- **THEN** checks distinguish construction failure from execution failure and observe awaited execution failures at the existing store reporter
- **AND** documentation describes captured route/URL configuration and does not promise that every invalid scheme is rejected during construction
- **AND** the example does not claim delivery of global routing, authorization guards or reset middleware
