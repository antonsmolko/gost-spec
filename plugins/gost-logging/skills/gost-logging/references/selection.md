# Choose the output before calling the logger

For each argument, ask who controls it and what debugging question it answers.

| Question | Keep | Risk to check |
| --- | --- | --- |
| Where did it fail? | Static module and operation, known stage | Interpolated paths, URLs with queries and user input in messages |
| What failed? | Approved method and integer HTTP status 100–599 | Request/response bodies, headers, personal data and credentials |
| Which trigger? | Explicitly recognized labels | Dynamic action/effect names, state, payload and invalid dispatch paths |
| What sort of exception? | Fixed classification or unknown | Mutable name, message, stack and nested cause, even on a familiar class |

An allowed key does not establish a safe value. For example, a method field can
contain a password. Compare against known application values and emit constants.
Omit unavailable fields. Never fall back to serializing the input. Check automatic
logger enrichment and downstream formatting for extra arguments too.

Reject a login log containing the request. It can expose passwords, bearer tokens,
cookies and personal data. A useful replacement is `[auth] [login] Request failed`
with `POST` and `401`. If both fields are invalid, keep the same operation text.
Do not place secrets in exception text even when the current handler omits it.
Review rethrows and callers for duplicate output. No automatic masking is assumed.
