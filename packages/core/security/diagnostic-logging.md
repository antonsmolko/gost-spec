# Diagnostic logging

ID: CORE-SECURITY-002.

Status: proposed (draft; not approved). Level: required.

## Requirement

The handler responsible for reporting a failure MUST use the project's logger
once per failure. Identify the module and operation with known application text.
Include a useful stage and status when available and validated. Constructing or
propagating an error MUST NOT cause duplicate reporting.

Select fields before output. Trace every string to its source, including labels
and formatting arguments. Map runtime labels to a finite set of approved values.
Omit missing or invalid fields or substitute a fixed category such as unknown.
Keep the operation visible even when all optional context is missing.

Exclude passwords, tokens, cookies, authorization headers, personal information,
URLs with queries, request and response bodies, state and payload dumps.
Treat exception messages, names, stacks and nested causes as untrusted.
Never forward arbitrary exceptions or context objects to the output.

## Rationale

A console can expose the same data as an external collector. A static operation
and a validated outcome can explain a failure without exposing the input.

## Applicability

Development and review of diagnostics in any language, including console-only
applications. The rule assumes no automatic masking or monitoring service.

## Verification

Exercise failures using synthetic secrets in each input, including nested
exceptions and unknown labels. Inspect every argument at the output boundary.
Verify a single useful record, valid status or stage where available, no secrets
and no duplicate record from a caller.
