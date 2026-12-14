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
