---
name: gost-logging
description: Write or review application error logs, diagnose failed requests, redirects and store effects, and check console output for sensitive data and duplicate reports.
---

# Diagnose an operation safely

1. Locate the existing logger, its formatter, output destinations and the handler
   that owns this failure. Follow a throw or result up to that handler. Keep one
   report. Preserve the application's error handling and return semantics.
2. Use the [field selection checklist](references/selection.md) to trace every
   output value. Explain which inputs could leak and why each retained value is
   useful. Keep the module, operation and any verified stage or status.
3. For TypeScript with GOST, check installed versions and public exports against
   the [worked examples](references/typescript.md). If a required logger or API
   is unavailable, report the missing prerequisite and mark verification incomplete.
   Never invent an export or silently upgrade dependencies.
4. Trigger failures with synthetic inputs. Capture **all** output arguments,
   including format strings, nested context and additional calls. Verify useful
   fields, fallback behavior, absence of secrets and one report per failure.
   Return the expected output, evidence and any unverified paths.

Use these steps even with only a local console. In projects using
`gost-functional-core`, keep logging out of pure reducers. With `gost-feature`,
separate business result actions from execution failures. With
`gost-svelte-shell`, keep the original failure inside the synchronous store
onError boundary and select fields there. These companion skills are optional.
