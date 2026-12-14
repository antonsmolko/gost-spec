# TypeScript diagnostics

Checked against the public root of @gost-kit/common 0.9.0 and 0.8.0.
Use the application's existing logger. These packages expose a logger object,
formatLog for text and throwError for construction and throwing.
The redirect handler reportError below belongs to this application.

## Review the call site

Each replacement calls the corresponding function in the complete file below.
Examples use synthetic inputs. The left column shows unsafe fragments.

| Avoid | Risk | Replacement and expected logical output |
| --- | --- | --- |
| `logger.error('Login failed', { request, response })` | Credentials, cookies, authorization headers, personal data and bodies | `loginFailed(request, response)` → `[auth] [login] Request failed`, `{ method: 'POST', status: 401 }` |
| `throwError({ module: 'auth', message: password })` | Exception text can escape through another handler | `invalidCredentials()` throws `[auth] Invalid credentials` with zero log calls |
| `logger.error(error, { destination })` | Query token, stack and nested cause | `await redirect(destination, replace)` on URIError → `[routing/create-router-conditions] Failed to redirect`, `{ cause: 'URIError' }` |
| `logger.error('Store failed', { state, failure })` | State, payload, path and raw exception | `reportStoreError(failure)` → `[store] Execution failed`, `{ kind: 'effect', action: 'Submit', effect: 'Send' }` for known triggers |

## `src/diagnostics/logging.ts`

```ts
import { formatLog, logger, throwError, type StoreError } from '@gost-kit/common';

export const invalidCredentials = (): never =>
  throwError({ module: 'auth', message: 'Invalid credentials' });

export const loginFailed = (request: { method?: unknown }, response: { status?: unknown }) => {
  const { status } = response;
  logger.error(
    formatLog({ module: 'auth', stage: 'login', message: 'Request failed' }),
    {
      ...(request.method === 'POST' ? { method: 'POST' } : {}),
      ...(typeof status === 'number' && Number.isInteger(status) && status >= 100 && status <= 599
        ? { status }
        : {}),
    },
  );
};

const classifyCause = (cause: unknown) => {
  try {
    return cause instanceof URIError ? 'URIError' : 'unknown';
  } catch {
    // A revoked proxy can throw during the prototype check.
    return 'unknown';
  }
};

const reportError = ({ cause }: { cause: unknown }) => {
  logger.error(
    formatLog({ module: 'routing/create-router-conditions', message: 'Failed to redirect' }),
    { cause: classifyCause(cause) },
  );
};

// Best-effort navigation intentionally resolves after reporting a failed replacement.
// If callers rely on rejection, preserve it and report once at the owning boundary.
export const redirect = async (destination: string, replace: (path: string) => Promise<void>) => {
  try {
    await replace(destination);
  } catch (cause) {
    reportError({ cause });
  }
};

type Trigger = { type: string };

export const reportStoreError = (failure: StoreError<Trigger, Trigger>) => {
  const { kind } = failure;
  const message = formatLog({ module: 'store', message: 'Execution failed' });
  if (kind === 'reset' || kind === 'dispatch') {
    logger.error(message, { kind });
    return;
  }

  const action = failure.action.type === 'Submit' ? 'Submit' : 'unknown';
  if (kind === 'effect') {
    const effect = failure.effect.type === 'Send' ? 'Send' : 'unknown';
    logger.error(message, { kind, action, effect });
    return;
  }

  logger.error(message, { kind, action });
};
```

Login owns the record for this failed request. Invalid or absent method/status
leaves the operation text and any other verified field. Construct errors below
this boundary without logging them again. The example redirect handles a failed
replacement locally. If the store owns reporting, let the failure propagate
there instead. Classify the cause without copying its mutable name or message.
Format the prefix once. For a URIError the complete console.error arguments are
`['❗ %c%s', 'color:red;font-weight:bold', '[routing/create-router-conditions] Failed to redirect', { cause: 'URIError' }]`.

Pass `onError: reportStoreError` to the existing store or call the reporter from
its synchronous onError handler. Only the store supplies the closed kind union.
For readState, reducer and writeState keep kind and action. Effect adds the
effect label. Unrecognized triggers produce unknown. Reset and dispatch emit
only kind because neither carries an action. Never forward a dispatch path.
Keep the original error and cause available to the handler. API result actions
remain business outcomes. A resolved dispatch does not prove business success.
