# Extend the existing application effector

Use this extension when the application needs shared API, action-forwarding and
navigation effects. Keep the existing provider/context and single store factory;
replace its empty contracts and composition as the application grows. An empty
foundation still uses the empty composition in [foundation](foundation.md).

This complete synthetic example uses common 0.8.0 / svelte 0.3.4. The application's
`createApplicationStore` supplies both api and navigation to the library's
`createAppEffector<Paths, RootAction, 'home'>`. Application ports provide transport,
router, location and alert delivery. Features describe effects; they do not
construct clients, navigation adapters or handler tables.

### `src/store/core.ts`

```ts
import {
  createApiEffect, define, reducing,
  type AppEffect, type AppError, type ScopedActions,
} from '@gost-kit/common';

export type Paths = {
  '/health': { get: { responses: { 200: { content: { 'application/json': boolean } } } } };
};
export const health = define.operation<Paths>()({ method: 'get', url: '/health' });
export type RootState = {
  status: 'idle' | 'loading' | 'ready' | 'error';
  theme: string;
  errors: AppError[];
};

type Action =
  | { type: 'LoadAction' }
  | { type: 'LoadedAction' }
  | { type: 'FailedAction'; payload: { errors: AppError[] } }
  | { type: 'ForwardAction'; payload: { theme: string } }
  | { type: 'SetThemeAction'; payload: { theme: string } }
  | { type: 'NavigateAction'; payload?: { replace?: boolean } }
  | { type: 'NotifyAction'; payload: { message: string } };

export type RootAction = ScopedActions<{ root: Action }>;
export type RootEffect = AppEffect<Paths, RootAction, 'home'> | { type: 'AlertEffect'; message: string };
export const rootState = (): RootState => ({ status: 'idle', theme: 'dark', errors: [] });
const handlers = define.reducer<RootState, Action, RootEffect>()({
  LoadAction: ({ state }) => ({
    state: { ...state, status: 'loading', errors: [] },
    effects: createApiEffect(health, {
      defaultError: { code: 'HEALTH_FAILED', message: 'Health request failed', path: [] },
      onSuccess: () => ({ action: 'root/LoadedAction' }),
      onError: (errors) => ({ action: 'root/FailedAction', payload: { errors } }),
    }),
  }),
  LoadedAction: ({ state }) => ({ state: { ...state, status: 'ready' } }),
  FailedAction: ({ state, action }) => ({ state: { ...state, status: 'error', errors: action.payload.errors } }),
  ForwardAction: ({ action }) => ({ effects: {
    type: 'DispatchActionEffect',
    action: { action: 'root/SetThemeAction', payload: action.payload },
  } }),
  SetThemeAction: ({ state, action }) => ({ state: { ...state, theme: action.payload.theme } }),
  NavigateAction: ({ action }) => ({ effects: {
    type: 'NavigateEffect', target: 'home', mode: 'router', replace: action.payload?.replace,
  } }),
  NotifyAction: ({ action }) => ({ effects: { type: 'AlertEffect', message: action.payload.message } }),
});
export const rootReducer = reducing<RootState, RootAction, RootEffect>({ root: handlers });
```

### `src/store/create-store.ts`

```ts
import { createStore } from '@gost-kit/svelte';
import {
  createApiClient, createAppEffector, createNavigationAdapter, define, effecting, logger,
  type NavigationRouter, type NavigationLocation, type StoreError,
} from '@gost-kit/common';
import { rootState, rootReducer, type Paths, type RootAction, type RootEffect } from './core';

export type ApplicationPorts = {
  onError?: typeof reportStoreError;
  fetch: typeof fetch;
  router: NavigationRouter;
  location: NavigationLocation;
  onAlert: (message: string) => void;
};

export const reportStoreError = (failure: StoreError<RootAction, RootEffect>): void => {
  // The store supplies a closed set of stages. Keep the original error internal.
  logger.error('[store] Execution failed', { kind: failure.kind });
};

export const createApplicationStore = (ports: ApplicationPorts) => {
  const api = createApiClient<Paths>({ baseUrl: 'https://api.example.invalid', fetch: ports.fetch });
  const navigation = createNavigationAdapter({
    routes: { home: { path: '/' } }, router: ports.router, location: ports.location,
  });
  const sharedHandlers = createAppEffector<Paths, RootAction, 'home'>({ api, navigation });
  const customHandlers = define.effector<RootAction, Extract<RootEffect, { type: 'AlertEffect' }>>({
    AlertEffect: async ({ effect }) => { ports.onAlert(effect.message); },
  });

  return createStore({
    initState: rootState,
    reducer: rootReducer,
    effector: effecting<RootAction, RootEffect, readonly [typeof sharedHandlers, typeof customHandlers]>(sharedHandlers, customHandlers),
    onError: ports.onError ?? reportStoreError,
  });
};
```

At the existing root, call this factory once with actual application ports and
pass its result to the existing provideStore. The context module still imports
the root contracts as types; feature components use its existing useStore.
For a disposable browser check, memory router/location ports avoid real redirects.

### `checks/application-effects-harness.ts`

```ts
import { createApplicationStore, reportStoreError } from '../src/store/create-store';

export const runApplicationEffectsProbe = async () => {
  const original = console.error;
  const observed: boolean[] = [];
  const calls: unknown[] = [];
  const alerts: string[] = [], paths: string[] = [];
  let failRouter = false, failApi = false;
  const cause = new Error('CANARY');
  const error = new Error('CANARY', { cause });

  console.error = (...args: unknown[]) => { calls.push(args); };
  try {
    const store = createApplicationStore({
      onError: (failure) => {
        observed.push(failure.error === error && error.cause === cause);

        reportStoreError(failure);
      },
      fetch: async () => failApi ? Response.json({}, { status: 503 }) : Response.json(true),
      router: {
        push: async (path: string) => { if (failRouter) throw error; paths.push(path); },
        replace: async (path: string) => { paths.push('replace:' + path); },
      },
      location: { origin: location.origin, assign: () => { throw Error('unexpected document'); }, replace: () => { throw Error('unexpected document'); } },
      onAlert: (message: string) => { alerts.push(message); },
    });

    await store.dispatch('root/LoadAction');

    const success = store.state.status;

    await store.dispatch('root/ForwardAction', { theme: 'light' });

    await store.dispatch('root/NotifyAction', { message: 'Saved' });

    await store.dispatch('root/NavigateAction');

    await store.dispatch('root/NavigateAction', { replace: true });

    failRouter = true;

    await store.dispatch('root/NavigateAction');

    failApi = true;

    await store.dispatch('root/LoadAction');

    const failed = store.state.status;
    const theme = store.state.theme;

    store.reset();

    return { success, failed, theme, alerts, paths, observed, calls, reset: store.state.status };
  } finally { console.error = original; }
};
```

### `checks/application-effects.pw.ts`

```ts
import { expect, test } from '@playwright/test';

test('one shell store runs shared/custom effects and reports original execution failures', async ({ page }) => {
  await page.goto('/');

  const result = await page.evaluate(async (modulePath) => {
    const { runApplicationEffectsProbe } = await import(/* @vite-ignore */ modulePath);

    return runApplicationEffectsProbe();
  }, '/checks/application-effects-harness.ts');

  expect(result).toEqual({
    success: 'ready', failed: 'error', theme: 'light', alerts: ['Saved'], paths: ['/', 'replace:/'],
    observed: [true],
    calls: [['❗ %c%s', 'color:red;font-weight:bold', '[store] Execution failed', { kind: 'effect' }]], reset: 'idle',
  });
});
```

The probe loads its test-only module through the disposable Vite server. All
application/library imports use normal paths and the public package root. The fixture's
Playwright configuration must own the server (reuseExistingServer:false).

Router mode defaults to push; replace selects router.replace. Unknown named
targets and rejected router promises reach the common store reporter. Effects
in one commit execute concurrently; ordered flows require explicit awaiting.
An API onError callback returns a business result action; execution failures go
to store.onError. A resolved dispatch Promise alone does not establish success.

Document mode resolves a target against captured location.origin, then requires
HTTP(S) and exact normalized allowedDocumentUrls membership, including query/hash.
An omitted/empty allowlist denies even same-origin, as in this example. Supply
the application's approved list when document navigation is needed. Malformed
configuration URLs can throw during construction; a non-HTTP target is rejected
during execution. Route paths, origin and allowlist are captured at construction.
The adapter does not validate subsequent HTTP redirects and is not a router,
authorization guard or reset middleware.

The synchronous onError callback receives the original error and cause. Use the
published logger.error method with fixed text and the store's known kind only.
Neither exceptions nor arbitrary context are automatically masked. Omit payloads,
invalid dispatch paths and unverified labels. The optional gost-logging skill
shows how to select additional safe fields and inspect console arguments.
