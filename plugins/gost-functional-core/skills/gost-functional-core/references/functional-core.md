# Public API recipe

Checked against registry-installed `@gost-kit/common@0.8.0` on Node `26.11.1`,
TypeScript `5.9.3` and `@types/node@26.6.5`. The package requires Node `^26.0.0`.
The [published package](https://www.npmjs.com/package/@gost-kit/common/v/0.8.0)
is the verified baseline; inspect the consumer's installed exports/types and
environment before adapting code. Other versions require their own checks.
Do not silently upgrade a consumer to match this example.

For the full API/action/navigation composition and custom handlers, see
[Application effects](application-effects.md). The API-only example below remains valid.

## Ownership and prerequisites

A feature's FC consists of `state.ts`, `action.ts`, `reducer.ts` and
`reducer.test.ts`. Keep the surrounding project layout. Import the application's
existing root contracts; do not add feature effect types or a feature effector.
`AppEffector`/`RootEffector` owns the shared handlers. For example, a reducer
returns an existing `ApiEffect` whose callbacks produce result actions; the
application handler performs the request and dispatches those returned actions.

The example assumes an existing app contract exposing `RootState`, `RootAction`,
`RootEffect`, `ApiError` and the response entity `User`. Reuse the public
`ApiEffect<Paths, RootAction>`. Each operation binds the
application's OpenAPI route/method to its response mapper.
Here `ApiError` aliases public `AppError`, whose `path` is `readonly string[]`.
The application owns the client, operation definitions, backend error mapping and `createApiEffector`.
If those prerequisites are unavailable, report incomplete integration rather
than creating a feature effect or transport handler.

For this synthetic POST `/user` example, the existing API operations and contracts are:

```ts
// src/app/api.ts
import {
  appError,
  define,
  guard,
  responsePipeline,
  type AppError,
} from '@gost-kit/common';
import type { User } from './contracts.js';

type UserDto = { user_id: number; full_name: string };

export type Paths = {
  '/staff': {
    get: { responses: { 200: { content: { 'application/json': UserDto[] } } } };
  };
  '/user': {
    post: {
      requestBody: { content: { 'application/json': { email: string } } };
      responses: { 200: { content: { 'application/json': UserDto } } };
    };
  };
};
const validateUser = (value: unknown): AppError[] => {
  if (!guard.record(value)) {
    return [
      appError({
        code: 'INVALID_USER',
        message: 'Expected a user object',
        path: [],
      }),
    ];
  }

  const errors: AppError[] = [];

  if (!guard.number(value.user_id)) {
    errors.push(
      appError({
        code: 'INVALID_USER_ID',
        message: 'Expected a user ID',
        path: ['user_id'],
      }),
    );
  }

  if (!guard.string(value.full_name)) {
    errors.push(
      appError({
        code: 'INVALID_FULL_NAME',
        message: 'Expected a full name',
        path: ['full_name'],
      }),
    );
  }

  return errors;
};
const mapUser = (dto: UserDto): User => ({
  id: String(dto.user_id),
  name: dto.full_name,
});
export const loadUser = define.operation<Paths>()({
  method: 'post',
  url: '/user',
  response: responsePipeline.validate(validateUser).map(mapUser),
});
export const loadStaff = define.operation<Paths>()({
  method: 'get',
  url: '/staff',
  response: responsePipeline.map((rows) => rows.map(mapUser)),
});
// A validation-only operation keeps the schema DTO in onSuccess.
export const validatedDto = define.operation<Paths>()({
  method: 'post',
  url: '/user',
  response: responsePipeline.validate(validateUser),
});
```

```ts
// src/app/contracts.ts
import type { ApiEffect, ScopedActions } from '@gost-kit/common';
import type { Paths } from './api.js';
import type { UserAction } from '../features/user/fc/action.js';
import type { UserState } from '../features/user/fc/state.js';

export type { AppError as ApiError } from '@gost-kit/common';
export type User = { id: string; name: string };
export type RootState = { user: UserState; preferences: { theme: string } };
export type RootAction = ScopedActions<{ users: UserAction }>;
export type RootEffect = ApiEffect<Paths, RootAction>;
```

Use generated API types in a real app. This small handwritten schema makes the
example checkable; schema-derived types do not validate response shapes at runtime.
The POST returns a DTO with `user_id`/`full_name`; its operation mapper produces
`User` before `onSuccess` receives it. GET `/staff` maps a different response
shape (an array). Keep DTOs/mappers/operations in the application's existing data
or API layer; the app paths here illustrate existing prerequisites, not a required
feature layout. Data definitions import domain types only; do not import reducers
or actions into an operation. Cross-file imports between these app contract
modules are type-only. The feature reducer imports its existing operation as a runtime value; unit tests
import the existing state factories as runtime values.

The existing root factory used by reducer tests composes fresh feature defaults:

```ts
// src/app/state.ts
import { define } from '@gost-kit/common';
import type { RootState } from './contracts.js';
import { createUserState } from '../features/user/fc/state.js';

export const rootState = define.state<RootState>((options = {}) => ({
  user: createUserState(),
  preferences: { theme: 'dark' },
  ...options,
}));
```

The existing app-level handler uses the public library implementation:

```ts
// src/app/effector.ts
import {
  createApiClient,
  createApiEffector,
  effecting,
  guard,
  type ApiClientOptions,
  type AppError,
} from '@gost-kit/common';
import type { Paths } from './api.js';
import type { RootAction, RootEffect } from './contracts.js';

// This example backend returns { errors: [{ code, message, path }] }.
const mapErrors = (body: unknown): AppError[] => {
  if (!guard.record(body) || !guard.array(body.errors)) return [];

  return body.errors.filter(
    (error): error is AppError =>
      guard.record(error) &&
      guard.string(error.code) &&
      guard.string(error.message) &&
      guard.array(error.path) &&
      error.path.every(guard.string),
  );
};

export const createRootEffector = (options: ApiClientOptions) => {
  const api = createApiClient<Paths>({
    ...options,
    mapErrors: options.mapErrors ?? mapErrors,
  });
  const apiHandlers = createApiEffector<Paths, RootAction>(api);

  return effecting<RootAction, RootEffect, readonly [typeof apiHandlers]>(apiHandlers);
};
```

Use the application's actual base URL and keep its existing client configuration,
backend error mapper and other global handlers. The mapper above validates only
the illustrated error envelope; adapt it to the backend contract. Without a
configured mapper, the library reports HTTP failures with an empty errors array.
For tests, pass a fake `fetch` in `options` when constructing the effector, before
any dispatch. Replacing `globalThis.fetch` after client construction does not
replace that client's captured transport. `https://api.example.invalid` is an
illustrative URL, not a service to call. No request, response mapper or callback
runs when `createApiEffect` constructs the effect description. The callbacks are
`onSuccess(data)` and `onError(errors, failure)`; both return result actions.
The first error argument is `AppError[]`, and the second is `ApiFailure` with
kind `http`, `network`, `contract` or `aborted`. Nonempty backend errors are
passed through after `mapErrors` adapts the backend response; an empty error
array becomes `[defaultError]`.
The handler awaits dispatch of the returned action. Omitting `onSuccess` skips
success dispatch; omitting `onError` reports the failure through the existing
store error reporter. Callback/dispatch exceptions are execution failures,
not API business errors. A mapper throw/rejection becomes a `contract` failure with empty library errors,
so the callback receives `[defaultError]`; request failures skip the mapper.
These differ from callback/dispatch exceptions, which propagate to the existing
store reporter. An async mapper is awaited; even an absent success callback does
not skip mapping. A direct `api.request` still returns the raw DTO.

## Validate and observe at the correct boundary

For common 0.8.0, use `response` when detailed response validation errors must
reach result actions. `responsePipeline.validate(validator).map(mapper)` validates
`unknown` before mapping. The validator returns `AppError[]` synchronously:
`[]` accepts the DTO; nonempty errors skip mapping and success dispatch and reach
`onError(errors, failure)` unchanged with `failure.kind === 'contract'`.
The example validates shape, not an invented nonempty-name business rule.
A validation-only pipeline omits `.map(...)` and preserves the schema DTO.
For mapper-only operations use `response: responsePipeline.map(mapper)`, as
shown by loadStaff. Omit response for DTO passthrough. Async mapping is awaited.
Pipeline throws/rejections use the existing empty-errors contract/defaultError
path, so return detailed validation errors rather than throwing to preserve paths.
Direct `api.request` returns DTOs and does not run operation validation.

The existing application client can receive `onFailure` through `ApiClientOptions`:

```ts
// src/app/observe-api-failure.ts
// Application-owned synchronous observer; pass to the existing client options.
import type { ApiClientOptions } from '@gost-kit/common';

export const observeApiFailure: NonNullable<ApiClientOptions['onFailure']> = (
  failure,
) => {
  console.error('API request failed', failure.kind, failure.status);
};
```

| Boundary | Purpose and failure behaviour |
| --- | --- |
| `createApiClient({ onFailure })` | Optional synchronous observation once per normalized request failure: HTTP, network, request contract or aborted; after HTTP mapErrors. Treat failure/nested errors as read-only. Observer throws are console-reported without replacing ApiResult; mapErrors throws reject before observation |
| `ApiEffect.onError(errors, failure)` | Returns the result action for request or response-pipeline failure; the shared application effector dispatches it. Nonempty validation errors retain code/message/path; empty errors select defaultError |
| `store.onError` | Reports uncaught execution and reset failures. API errors handled by an effect callback are not automatically store execution failures |

A successful HTTP response with an invalid DTO is validated **after** api.request,
so it does not call the client's `onFailure`. The same applies to mapper failures.
Do not promise global interception of these later failures, automatic refresh,
retry, cancellation or business success from a resolved dispatch promise.

## Feature example

Illustrative location: `src/features/user/fc/`. The already existing application
contracts are at `src/app/contracts.ts`, and its ready-made root-state factory
`rootState` is at `src/app/state.ts`. Adjust names/paths to the project; use its
existing state factories with overrides rather than hand-building root state.

### state.ts

```ts
import { define } from '@gost-kit/common';
import type { ApiError, User } from '../../../app/contracts.js';

export type UserState = {
  email: string;
  status: 'idle' | 'loading' | 'ready' | 'error';
  data?: User;
  errors: ApiError[];
};
export const createUserState = define.state<UserState>((options = {}) => ({
  email: '',
  status: 'idle',
  errors: [],
  ...options,
}));
```

### action.ts

```ts
import type { ApiError, User } from '../../../app/contracts.js';

export type UserAction =
  | { type: 'LoadAction' }
  | { type: 'SuccessReceiveAction'; payload: { response: User } }
  | { type: 'ErrorReceiveAction'; payload: { errors: ApiError[] } };
```

### reducer.ts

```ts
import { createApiEffect, define } from '@gost-kit/common';
import { loadUser } from '../../../app/api.js';
import type { RootEffect, RootState } from '../../../app/contracts.js';
import type { UserAction } from './action.js';
import type { UserState } from './state.js';

export const createLoadUserEffect = ({ email }: { email: string }) =>
  createApiEffect(loadUser, {
    body: { email },
    defaultError: {
      code: 'USER_LOAD_FAILED',
      message: 'Could not load user',
      path: [],
    },
    onSuccess: (response) => ({
      action: 'users/SuccessReceiveAction',
      payload: { response },
    }),
    onError: (errors) => ({
      action: 'users/ErrorReceiveAction',
      payload: { errors },
    }),
  }) satisfies RootEffect;

export const userReducer = define.reducer<
  UserState,
  UserAction,
  RootEffect,
  RootState
>()({
  LoadAction: ({ state }) => ({
    state: {
      ...state,
      status: 'loading',
      errors: [],
    },
    effects: createLoadUserEffect({ email: state.email }),
  }),
  SuccessReceiveAction: ({ state, action }) => ({
    state: {
      ...state,
      status: 'ready',
      data: action.payload.response,
      errors: [],
    },
  }),
  ErrorReceiveAction: ({ state, action }) => ({
    state: {
      ...state,
      status: 'error',
      errors: action.payload.errors,
    },
  }),
});
```

### reducer.test.ts

```ts
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { reducing, scope } from '@gost-kit/common';
import type { RootAction, RootEffect, RootState } from '../../../app/contracts.js';
import { rootState } from '../../../app/state.js';
import { userReducer, createLoadUserEffect } from './reducer.js';
import { createUserState } from './state.js';

type UserRoutedAction = Extract<RootAction, { scope: 'users' }>;

const reducer = reducing<RootState, UserRoutedAction, RootEffect>({
  users: scope('user', userReducer),
});

describe('createLoadUserEffect callbacks before root-effect widening', () => {
  const effect = createLoadUserEffect({ email: 'user@example.invalid' });

  test('success returns the users result action and its domain response', () => {
    const response = Object.freeze({ id: 'one', name: 'Ada' });

    assert.ok(effect.onSuccess);

    assert.deepEqual(effect.onSuccess(response), {
      action: 'users/SuccessReceiveAction',
      payload: { response },
    });
  });

  test('failure returns the users error action and unchanged API errors', () => {
    const errors = [{ code: 'OFFLINE', message: 'offline', path: [] }];

    assert.ok(effect.onError);

    assert.deepEqual(effect.onError(errors, { kind: 'network', errors: [] }), {
      action: 'users/ErrorReceiveAction',
      payload: { errors },
    });
  });
});

describe('userReducer', () => {
  describe('LoadAction', () => {
    const before = rootState({
      user: createUserState({ email: 'user@example.invalid' }),
    });
    const { state, effects } = reducer(before, {
      scope: 'users',
      type: 'LoadAction',
    });

    test('sets loading status', () => {
      assert.equal(state.user.status, 'loading');
    });

    test('returns the existing API effect with request parameters', () => {
      assert.equal(effects.length, 1);

      const [effect] = effects;

      assert.ok(effect.type === 'ApiEffect');

      assert.equal(effect.operation.method, 'post');

      assert.equal(effect.operation.url, '/user');

      assert.deepEqual(effect.body, { email: 'user@example.invalid' });

      assert.deepEqual(effect.defaultError, {
        code: 'USER_LOAD_FAILED',
        message: 'Could not load user',
        path: [],
      });
    });

    test('describes callbacks without executing them', () => {
      const [effect] = effects;

      assert.equal(typeof effect.onSuccess, 'function');

      assert.equal(typeof effect.onError, 'function');
    });

    test('preserves the input and neighbouring state', () => {
      assert.equal(before.user.status, 'idle');

      assert.equal(state.user.email, before.user.email);

      assert.equal(state.preferences, before.preferences);
    });
  });

  describe('SuccessReceiveAction', () => {
    const response = {
      id: 'one',
      name: 'Ada',
    };
    const { state, effects } = reducer(
      rootState({ user: createUserState({ status: 'loading' }) }),
      {
        scope: 'users',
        type: 'SuccessReceiveAction',
        payload: { response },
      },
    );

    test('sets ready status', () => {
      assert.equal(state.user.status, 'ready');
    });

    test('stores the response', () => {
      assert.deepEqual(state.user.data, response);
    });

    test('clears errors and returns no effects', () => {
      assert.deepEqual(state.user.errors, []);

      assert.deepEqual(effects, []);
    });
  });

  describe('ErrorReceiveAction', () => {
    const cases = [
      {
        code: 'OFFLINE',
        message: 'offline',
        path: [],
      },
      {
        code: 'INVALID_EMAIL',
        message: 'invalid email',
        path: ['email'],
      },
    ];

    for (const error of cases) {
      describe(error.code, () => {
        const errors = [error];
        const { state, effects } = reducer(
          rootState({ user: createUserState({ status: 'loading' }) }),
          {
            scope: 'users',
            type: 'ErrorReceiveAction',
            payload: { errors },
          },
        );

        test('sets error status', () => {
          assert.equal(state.user.status, 'error');
        });

        test('stores API errors unchanged', () => {
          assert.deepEqual(state.user.errors, errors);
        });

        test('returns no effects for this transition', () => {
          assert.deepEqual(effects, []);
        });
      });
    }
  });
});
```

Each scenario independently calls the pure reducer with a factory-built input
and an action, then checks returned state/effect descriptions. Result actions
are supplied directly, without chaining a request and its response. There is no
store, dispatcher, request or effect execution in these unit tests. Use the
project's test runner (`describe.each` when available); the loop above uses the
built-in Node runner. Check actual request/callback/dispatch flow separately at
the application integration boundary.

After a concrete factory result is widened to `ApiEffect<Paths, RootAction>`,
its stored success callback accepts `never`: the root contract intentionally
forgets each mapper's data type. Reading `effect.operation.method/url` checks
route metadata but does not restore that callback type. Reducer unit tests inspect
the descriptor and supply result actions directly. The pure `createLoadUserEffect`
helper above retains the concrete factory result with `satisfies RootEffect`, so
its tests assert both returned dispatch objects without executing I/O. It
describes an existing application effect; it
does not define a feature effect type or handler. Test request/dispatch execution
separately through the real application handler. Do not recover erased types
with a cast.

Handler tables describe only their owned local action union. When an existing
root union grows, keep its root handler table typed to root actions, rather than
requiring it to handle every feature action. Reuse the existing complete root
reducer in unit tests, or narrow a namespace-only test composition with
`Extract<RootAction, { scope: 'users' }>` as above. Root scope is optional in
ScopedActions: a required `{ scope: 'root' }` filter would lose those actions;
retain them with the actual optional-scope contract or exclude feature scopes.

## Dispatch inputs and reducer inputs

Local declarations keep business data in `payload`. `ScopedActions` adds the
routing namespace; it need not match the root state property. Prefer the string
call form for UI and application intents:

```ts
// src/app/intents.ts
import type { Dispatch } from '@gost-kit/common';
import type { RootAction, User } from './contracts.js';

export const requestUser = (dispatch: Dispatch<RootAction>) =>
  dispatch('users/LoadAction');
export const receiveUser = (dispatch: Dispatch<RootAction>, response: User) =>
  dispatch('users/SuccessReceiveAction', { response });
```

The equivalent callback/object input is
`{ action: 'users/SuccessReceiveAction', payload: { response } }`; it is typed by
`DispatchAction<RootAction>`. `createApiEffect` infers callback dispatch objects;
when supplying its generic success/error parameters explicitly, use the matching
`DispatchAction<SuccessAction>` / `DispatchAction<ErrorAction>` types. The wider
`ApiEffect<Paths, RootAction>` contract takes the client schema and the internal
application action union. Do not substitute one generic contract for the other.

Dispatch normalizes the path to `{ scope: 'users', type: 'SuccessReceiveAction',
payload: { response } }` before calling the reducer. Direct reducer unit tests
use that internal shape. API callback assertions check the external dispatch
shape; they do not execute a request or dispatch. Callbacks are dispatched by
the application `createApiEffector`, as in the existing example.

An action without data omits payload. Required payloads cannot be omitted;
all-optional object payloads may be omitted, so the reducer must handle an
undefined payload in that case. Primitive and array payloads retain their
declared types. Root calls use `root/Action`, including object callbacks. Keep
namespace/action/payload correlated through public `Dispatch`/`DispatchAction`
rather than maintaining a separate registry or widening to a generic string.
Invalid runtime paths report `StoreError` kind `dispatch` with the original
path and no normalized action. Execution failures have an internal action;
business outcome still comes from result state/actions.

## FC contracts that matter

`define.reducer<State, LocalAction, RootEffect, RootState>()(handlers)` creates
a checked table. Handlers receive `{ state, action }` and root state as their
second argument. Their draft may omit `state` or `effects`. A supplied state
replaces that level completely, not a partial patch; omitted state preserves
it. `reducing` normalizes a single effect or array into `{ state, effects: [] }`.

`ScopedActions` adds routing scope to local actions. Local declarations have no
`scope`. Action types end in `Action`, effect types in `Effect`. Namespace
`users` and state property `user` are independent. `define.state` accepts a value
or initializer; a value is shallow-copied, while the factory above creates a
fresh errors array per state. Do not hide compatibility errors with `any`/casts.

`createDispatch` commits state before executing effects and awaits its effects
and nested dispatches that handlers await. Execution failures are reported via
`onError`; a resolved promise does not establish business success. Check result
actions/state. No automatic cancellation, ordering protection or rollback is
implied. Response validation and error normalization belong to the application's
data/API boundary: configure response validation in the operation definition
(as in `src/app/api.ts` above) and backend error normalization in the client.
Feature reducers consume result actions and never validate raw API responses.


## Shared client configuration and a prepared request

Keep this at the application/API boundary. Use `ApiPaths<typeof config>` for
both operations and the application's `ApiEffect` / `createApiEffector` inputs.
Put configured headers in config; the second constructor argument excludes
headers, unlike the original schema-based constructor.
Matching config header names is case-insensitive; request header keys keep the
schema spelling. An incompatible configured string does not make that required
header optional. Other required headers, path parameters and body remain required.
`environmentHeaders` declares a per-method environment guarantee: the client does
not send those headers. Only declare Origin where the browser/transport provides
it. The original constructor keeps the unmodified schema requirements.

```ts
// src/app/request-example.ts
// Application-owned request configuration, independent of feature reducers.
import {
  createApiClient,
  createApiEffect,
  define,
  type ApiClientOptions,
  type ApiEffect,
  type ApiPaths,
} from '@gost-kit/common';

export type Paths = {
  '/reports/{id}': {
    post: {
      parameters: {
        path: { id: string };
        header: { Origin: string; 'X-CSRF': '1'; 'Idempotency-Key': string };
      };
      requestBody: { content: { 'application/json': { published: boolean } } };
      responses: { 200: { content: { 'application/json': boolean } } };
    };
  };
};
export const config = define.config<Paths>()({
  headers: { 'x-csrf': '1' },
  environmentHeaders: { post: ['Origin'] },
});
export type AppPaths = ApiPaths<typeof config>;
export const publish = define.operation<AppPaths>()({
  method: 'post',
  url: '/reports/{id}',
});
export const createConfigured = (
  options: Omit<ApiClientOptions, 'baseUrl' | 'headers'>,
) =>
  createApiClient(config, {
    baseUrl: 'https://api.example.invalid',
    ...options,
  });
export const createPlain = (options: Omit<ApiClientOptions, 'baseUrl'>) =>
  createApiClient<Paths>({
    baseUrl: 'https://api.example.invalid',
    ...options,
  });
export const input = {
  params: { path: { id: 'one' }, header: { 'Idempotency-Key': 'attempt-1' } },
  body: { published: true },
};
export type Action = {
  type: 'PublishedAction';
  payload: { published: boolean };
};
export const makePublish = () =>
  createApiEffect(publish, {
    ...input,
    defaultError: {
      code: 'PUBLISH_FAILED',
      message: 'Could not publish',
      path: [],
    },
    onSuccess: (published) => ({
      action: 'root/PublishedAction',
      payload: { published },
    }),
  });
// The derived schema and action union are also the root handler/effect inputs.
const example: ApiEffect<AppPaths, Action> = makePublish();

void example;

// Compiled constraints; these calls do not execute in runtime probes.
const types = () => {
  const api = createConfigured({});

  createConfigured({
    // @ts-expect-error configured headers belong to config, not client options
    headers: { 'X-Extra': 'lost' },
  });

  void api.request('post', '/reports/{id}', input);

  void api.request('post', '/reports/{id}', {
    // @ts-expect-error the unrelated required header is not supplied by config
    params: { path: { id: 'one' } },
    body: input.body,
  });

  void api.request('post', '/reports/{id}', {
    // @ts-expect-error path remains required
    params: { header: input.params.header },
    body: input.body,
  });

  // @ts-expect-error body remains required
  void api.request('post', '/reports/{id}', { params: input.params });

  // @ts-expect-error plain clients retain Origin and X-CSRF requirements
  void createPlain({}).request('post', '/reports/{id}', input);

  const incompatible = define.config<Paths>()({
    headers: { 'X-CSRF': '2' },
    environmentHeaders: { post: ['Origin'] },
  });

  // Configuration accepts the string; it does not make X-CSRF optional.
  void createApiClient(incompatible, {
    baseUrl: 'https://api.example.invalid',
  }).request(
    'post',
    '/reports/{id}',
    // @ts-expect-error an incompatible configured value does not satisfy the header
    input,
  );

  createApiEffect(publish, {
    // @ts-expect-error effects retain required request headers
    params: { path: { id: 'one' } },
    body: input.body,
    defaultError: { code: 'FAILED', message: 'failed', path: [] },
  });

  createConfigured({
    // @ts-expect-error request hooks must be synchronous
    onRequest: async () => {},
  });

  createPlain({
    // @ts-expect-error a hook cannot return a replacement Request
    onRequest: () => new Request('https://api.example.invalid'),
  });
};

void types;
```

Pass a synchronous hook to either constructor, for example:

```ts
// src/app/request-hook.ts
import type { ApiClientOptions } from '@gost-kit/common';

export const onRequest: NonNullable<ApiClientOptions['onRequest']> = ({ request }) => {
  request.headers.set('X-Request-Id', crypto.randomUUID());
};
```

`onRequest` sees the prepared serialized URL/body/signal and merged headers
immediately before the selected fetch, including per-request fetch overrides.
Mutate headers in place; return undefined, never a replacement Request or Promise.
If it throws, fetch is skipped and existing normalization applies (ordinary Error
→ network; an aborted signal takes precedence). `onFailure` observes the normalized
failure once; effect callbacks and store execution reporting retain their separate
boundaries. It is not a deferred body builder or automatic secret masking. A login
migration requiring private one-time request data needs its own verified contract.

Check this example with injected fetch: both constructors, transport override,
prepared body/headers/signal, throw/abort and a configured operation through the
real API handler. Keep these request checks separate from pure reducer tests.
