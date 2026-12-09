# Complete users example

Read [the recipe](modular-feature.md) for boundaries and adaptation. These are
complete synthetic files from one checked consumer. Reuse your application's
existing foundation/handlers; bootstrap and demo transport here make the example
runnable, rather than instructing creation of another consumer store.

Save this listing as users-example.md in the disposable consumer (or set
GOST_FEATURE_EXAMPLE to the installed copy) for the parity test. Reconstruct the
files below, use npm install --ignore-scripts to resolve the pinned package.json
(or npm ci with the separately supplied fixture lockfile), inspect installed
versions/exports, then run check, test:unit, test:integration, build and
test:browser. Install Playwright Chromium separately if needed. Use an empty
4195 port; the browser configuration rejects an existing server.

The handwritten Paths type is a small generated-schema equivalent. Real projects
reuse their actual generated output. demo.ts is only an injected test backend.
application.ts is only the plain common dispatch integration harness; the browser
uses one shell store/provider from App.svelte. Type-only imports of root contracts
are intentional; FC/data entrypoints and UI entrypoints are separate.

## Files

### `package.json`

```json
{
  "name": "gost-modular-feature-fixture",
  "private": true,
  "type": "module",
  "engines": {
    "node": "^26.0.0"
  },
  "scripts": {
    "dev": "vite --host 127.0.0.1",
    "check": "svelte-check --tsconfig ./tsconfig.json && tsc --noEmit",
    "build": "vite build",
    "test:unit": "node --test 'src/**/*.test.ts'",
    "test:integration": "node --test 'checks/**/*.test.ts'",
    "test:browser": "playwright test"
  },
  "dependencies": {
    "@gost-kit/common": "0.8.0",
    "@gost-kit/svelte": "0.3.4",
    "svelte": "5.57.2"
  },
  "devDependencies": {
    "@playwright/test": "1.64.1",
    "@sveltejs/vite-plugin-svelte": "7.3.1",
    "@types/node": "26.6.5",
    "svelte-check": "4.7.7",
    "typescript": "5.9.3",
    "vite": "8.3.5"
  }
}
```

### `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "noEmit": true,
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "skipLibCheck": true,
    "types": ["vite/client", "node"]
  },
  "include": ["src/**/*.ts", "src/**/*.svelte", "vite.config.ts", "playwright.config.ts", "checks/**/*.ts"]
}
```

### `vite.config.ts`

```ts
import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({ plugins: [svelte()] });
```

### `playwright.config.ts`

```ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './checks',
  testMatch: '**/*.pw.ts',
  use: {
    baseURL: 'http://127.0.0.1:4195',
    browserName: 'chromium',
  },
  webServer: {
    command: 'npm run dev -- --port 4195 --strictPort',
    url: 'http://127.0.0.1:4195',
    reuseExistingServer: false,
  },
});
```

### `index.html`

```html
<!doctype html>
<html lang="en">
  <head><meta charset="UTF-8" /><title>Existing SPA</title></head>
  <body><div id="app"></div><script type="module" src="/src/main.ts"></script></body>
</html>
```

### `src/app/page.presenter.test.ts`

```ts
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { pagePresenter } from './page.presenter.ts';

describe('pagePresenter', () => {
  describe('list', () => {
    test('selects the list page when it is current', () => {
      const { list } = pagePresenter({ page: 'list' });

      assert.equal(list, true);
    });

    test('clears the list flag when the create page is current', () => {
      const { list } = pagePresenter({ page: 'create' });

      assert.equal(list, false);
    });
  });

  describe('create', () => {
    test('selects the create page when it is current', () => {
      const { create } = pagePresenter({ page: 'create' });

      assert.equal(create, true);
    });

    test('clears the create flag when the list page is current', () => {
      const { create } = pagePresenter({ page: 'list' });

      assert.equal(create, false);
    });
  });
});
```

### `src/app/page.presenter.ts`

```ts
import type { Page } from '../shared/navigation/contracts.ts';

export type PageView = { list: boolean; create: boolean };
export const pagePresenter = ({ page }: { page: Page }): PageView => ({
  list: page === 'list',
  create: page === 'create',
});
```

### `src/demo.ts`

```ts
// Test/demo backend only. A real application supplies its existing transport.
import type { UserDto } from './features/users/common/index.ts';

export const createDemoTransport = (failure: boolean): typeof fetch => {
  let rows: UserDto[] = [
    {
      user_id: '1',
      full_name: 'Ada',
    },
    {
      user_id: '2',
      full_name: 'Grace',
    },
  ];

  return async (input, init) => {
    const request = new Request(input, init);
    const reply = (body: unknown, status = 200) =>
      new Response(JSON.stringify(body), {
        status,
        headers: { 'content-type': 'application/json' },
      });

    if (failure)
      return reply(
        {
          errors: [
            {
              code: 'DENIED',
              message: 'Demo denied',
              path: [],
            },
          ],
        },
        403,
      );

    if (request.method === 'POST') {
      const body: unknown = await request.json();

      if (
        typeof body !== 'object' ||
        body === null ||
        !('name' in body) ||
        typeof body.name !== 'string'
      ) {
        return reply(
          {
            errors: [
              {
                code: 'INVALID',
                message: 'Invalid name',
                path: ['name'],
              },
            ],
          },
          400,
        );
      }

      if (body.name === 'Taken') {
        return reply(
          {
            errors: [
              {
                code: 'NAME_TAKEN',
                message: 'Choose another name',
                path: ['name'],
              },
              {
                code: 'FORM',
                message: 'Check the form',
                path: [],
              },
            ],
          },
          400,
        );
      }

      const created = {
        user_id: String(rows.length + 1),
        full_name: body.name,
      };

      rows = [...rows, created];

      return reply(created);
    }

    return reply(rows);
  };
};
```

### `src/features/users/common/data/dto/user.ts`

```ts
import type { Components } from '../../../../../shared/api/schema.ts';

export type UserDto = Components['schemas']['User'];
```

### `src/features/users/common/data/mappers/user.ts`

```ts
import type { UserDto } from '../dto/user.ts';
import type { User } from '../../domain/entities/user.ts';

export const mapUser = (dto: UserDto): User => ({
  id: dto.user_id,
  name: dto.full_name,
});
```

### `src/features/users/common/domain/entities/user.ts`

```ts
export type User = { id: string; name: string };
export const user = (options: Partial<User> = {}): User => ({
  id: '1',
  name: 'Ada',
  ...options,
});
```

### `src/features/users/common/index.ts`

```ts
export { mapUser } from './data/mappers/user.ts';
export { user } from './domain/entities/user.ts';
export type { User } from './domain/entities/user.ts';
export type { UserDto } from './data/dto/user.ts';
export { validateUser, validateUsers } from './data/validation/user.ts';
```

### `src/features/users/create/app/routing/enter.ts`

```ts
import type { DispatchAction } from '@gost-kit/common';
import type { RootAction } from '../../../../../store/contracts.ts';

export const enterCreate = (): DispatchAction<RootAction> => ({
  action: 'registration/EnterAction',
});
```

### `src/features/users/create/data/api/create-user.ts`

```ts
import { define, responsePipeline } from '@gost-kit/common';
import type { Paths } from '../../../../../shared/api/schema.ts';
import { mapUser, validateUser } from '../../../common/index.ts';

export const createUser = define.operation<Paths>()({
  method: 'post',
  url: '/users',
  response: responsePipeline.validate(validateUser).map(mapUser),
});
```

### `src/features/users/create/domain/fc/action.ts`

```ts
import type { AppError } from '@gost-kit/common';
import type { User } from '../../../common/index.ts';

export type CreateAction =
  | { type: 'EnterAction' }
  | { type: 'NameChangedAction'; payload: { name: string } }
  | { type: 'SubmitAction' }
  | { type: 'CreatedAction'; payload: { user: User } }
  | { type: 'FailedAction'; payload: { errors: AppError[] } };
```

### `src/features/users/create/domain/fc/reducer.test.ts`

```ts
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { rootReducer } from '../../../../../store/reducer.ts';
import { rootState } from '../../../../../store/state.ts';
import { createState } from './state.ts';
import { user } from '../../../common/domain/entities/user.ts';

describe('createReducer', () => {
  describe('SubmitAction', () => {
    const before = rootState({ 'users-create': createState({ name: 'Ada' }) });
    const { state, effects } = rootReducer(before, {
      scope: 'registration',
      type: 'SubmitAction',
    });

    test('sets loading without changing another scenario', () => {
      assert.equal(state['users-create'].status, 'loading');

      assert.equal(before['users-create'].status, 'idle');

      assert.equal(state['users-list'], before['users-list']);
    });

    test('describes request body and receiver actions', () => {
      const [effect] = effects;

      assert.ok(effect.type === 'ApiEffect');

      assert.equal(effect.operation.method, 'post');

      assert.deepEqual(effect.body, { name: 'Ada' });

      assert.ok(effect.onSuccess && effect.onError);
    });
  });

  describe('SubmitAction with blank name', () => {
    const { state, effects } = rootReducer(rootState(), {
      scope: 'registration',
      type: 'SubmitAction',
    });

    test('reports validation error without API', () => {
      assert.equal(state['users-create'].status, 'error');

      assert.equal(state['users-create'].errors[0].code, 'NAME_REQUIRED');

      assert.deepEqual(effects, []);
    });
  });

  describe('CreatedAction', () => {
    const { state, effects } = rootReducer(
      rootState({ 'users-create': createState({ status: 'loading' }) }),
      {
        scope: 'registration',
        type: 'CreatedAction',
        payload: { user: user() },
      },
    );

    test('stores domain result and describes app navigation', () => {
      assert.equal(state['users-create'].status, 'ready');

      assert.deepEqual(state['users-create'].created, user());

      assert.deepEqual(effects, [
        {
          type: 'NavigateEffect',
          target: 'list',
        },
      ]);
    });
  });

  describe('FailedAction', () => {
    const errors = [
      {
        code: 'INVALID',
        message: 'Invalid name',
        path: ['name'],
      },
    ];
    const { state, effects } = rootReducer(
      rootState({ 'users-create': createState({ status: 'loading' }) }),
      {
        scope: 'registration',
        type: 'FailedAction',
        payload: { errors },
      },
    );

    test('stores API errors without navigation', () => {
      assert.equal(state['users-create'].status, 'error');

      assert.equal(state['users-create'].errors, errors);

      assert.deepEqual(effects, []);
    });
  });
});
```

### `src/features/users/create/domain/fc/reducer.ts`

```ts
import { createApiEffect, define } from '@gost-kit/common';
import type { RootEffect, RootState } from '../../../../../store/contracts.ts';
import { createUser } from '../../data/api/create-user.ts';
import type { CreateAction } from './action.ts';
import { createState, type CreateState } from './state.ts';

export const createReducer = define.reducer<
  CreateState,
  CreateAction,
  RootEffect,
  RootState
>()({
  EnterAction: () => ({ state: createState() }),
  NameChangedAction: ({ state, action }) => ({
    state: {
      ...state,
      name: action.payload.name,
    },
  }),
  SubmitAction: ({ state }) => {
    const name = state.name.trim();

    if (!name)
      return {
        state: {
          ...state,
          status: 'error',
          errors: [
            {
              code: 'NAME_REQUIRED',
              message: 'Name is required',
              path: ['name'],
            },
          ],
        },
      };

    return {
      state: {
        ...state,
        status: 'loading',
        errors: [],
      },
      effects: createApiEffect(createUser, {
        body: { name },
        defaultError: {
          code: 'CREATE_FAILED',
          message: 'Could not create user',
          path: [],
        },
        onSuccess: (user) => ({
          action: 'registration/CreatedAction',
          payload: { user },
        }),
        onError: (errors) => ({
          action: 'registration/FailedAction',
          payload: { errors },
        }),
      }),
    };
  },
  CreatedAction: ({ state, action }) => ({
    state: {
      ...state,
      status: 'ready',
      created: action.payload.user,
      errors: [],
    },
    effects: {
      type: 'NavigateEffect',
      target: 'list',
    },
  }),
  FailedAction: ({ state, action }) => ({
    state: {
      ...state,
      status: 'error',
      errors: action.payload.errors,
    },
  }),
});
```

### `src/features/users/create/domain/fc/state.ts`

```ts
import { define, type AppError } from '@gost-kit/common';
import type { User } from '../../../common/index.ts';

export type CreateState = {
  status: 'idle' | 'loading' | 'ready' | 'error';
  name: string;
  created?: User;
  errors: AppError[];
};
export const createState = define.state<CreateState>((options = {}) => ({
  status: 'idle',
  name: '',
  errors: [],
  ...options,
}));
```

### `src/features/users/create/index.ts`

```ts
export { createUser } from './data/api/create-user.ts';
export { createState } from './domain/fc/state.ts';
export type { CreateState } from './domain/fc/state.ts';
export type { CreateAction } from './domain/fc/action.ts';
export { createReducer } from './domain/fc/reducer.ts';
export { enterCreate } from './app/routing/enter.ts';
```

### `src/features/users/create/ui/components/create.presenter.test.ts`

```ts
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { createState } from '../../domain/fc/state.ts';
import { createPresenter } from './create.presenter.ts';

describe('createPresenter', () => {
  describe('button', () => {
    test('shows the saving label while loading', () => {
      const { button } = createPresenter({ input: createState({ status: 'loading' }) });

      assert.equal(button, 'Saving');
    });

    test('shows the save label after an error', () => {
      const { button } = createPresenter({ input: createState({ status: 'error' }) });

      assert.equal(button, 'Save user');
    });
  });

  describe('name', () => {
    test('keeps the default empty name after an error', () => {
      const { name } = createPresenter({ input: createState({ status: 'error' }) });

      assert.equal(name, '');
    });
  });

  describe('error', () => {
    test('shows the message from a failed request', () => {
      const input = createState({
        status: 'error',
        errors: [
          {
            code: 'E',
            message: 'Invalid name',
            path: ['name'],
          },
        ],
      });
      const { error } = createPresenter({ input });

      assert.equal(error, 'Invalid name');
    });
  });

  test('returns the complete loading view and preserves its input', () => {
    const input = createState({
      name: ' Ada ',
      status: 'loading',
    });
    const before = structuredClone(input);

    assert.deepEqual(createPresenter({ input }), {
      name: ' Ada ',
      disabled: true,
      failed: false,
      error: '',
      nameError: '',
      formError: '',
      button: 'Saving',
    });

    assert.deepEqual(input, before);
  });

  test('marks the form as failed and editable after an error', () => {
    const { failed, disabled } = createPresenter({
      input: createState({ status: 'error' }),
    });

    assert.equal(failed, true);

    assert.equal(disabled, false);
  });
});

describe('createPresenter validation paths', () => {
  test('keeps name and form messages independent', () => {
    const input = createState({
      errors: [
        {
          code: 'FORM',
          message: 'Check the form',
          path: [],
        },
        {
          code: 'NAME',
          message: 'Choose another name',
          path: ['name'],
        },
        {
          code: 'NESTED',
          message: 'Nested detail',
          path: ['name', 'detail'],
        },
      ],
    });
    const { nameError, formError } = createPresenter({ input });

    assert.equal(nameError, 'Choose another name');

    assert.equal(formError, 'Check the form');
  });

  test('uses an empty field fallback without translating wire response paths', () => {
    const { nameError, formError } = createPresenter({
      input: createState({
        errors: [
          {
            code: 'WIRE',
            message: 'Invalid response name',
            path: ['full_name'],
          },
        ],
      }),
    });

    assert.equal(nameError, '');

    assert.equal(formError, '');
  });
});
```

### `src/features/users/create/ui/components/create.presenter.ts`

```ts
import { appErrors } from '@gost-kit/common';
import type { CreateState } from '../../domain/fc/state.ts';

export type CreateView = {
  name: string;
  disabled: boolean;
  failed: boolean;
  error: string;
  nameError: string;
  formError: string;
  button: string;
};
export const createPresenter = ({ input }: { input: CreateState }): CreateView => ({
  name: input.name,
  disabled: input.status === 'loading',
  failed: input.status === 'error',
  error: appErrors
    .getMessages({
      errors: input.errors,
      path: [],
      match: 'prefix',
    })
    .join('; '),
  nameError:
    appErrors.getMessage({
      errors: input.errors,
      path: ['name'],
    }) ?? '',
  formError:
    appErrors.getMessage({
      errors: input.errors,
      path: [],
    }) ?? '',
  button: input.status === 'loading' ? 'Saving' : 'Save user',
});
```

### `src/features/users/create/ui/index.ts`

```ts
export { default as CreatePage } from './pages/CreatePage.svelte';
```

### `src/features/users/list/app/routing/enter.ts`

```ts
import type { DispatchAction } from '@gost-kit/common';
import type { RootAction } from '../../../../../store/contracts.ts';

export const enterList = (): DispatchAction<RootAction> => ({
  action: 'directory/EnterAction',
});
```

### `src/features/users/list/data/api/list-users.ts`

```ts
import { define, responsePipeline } from '@gost-kit/common';
import type { Paths } from '../../../../../shared/api/schema.ts';
import { mapUser, validateUsers, type UserDto } from '../../../common/index.ts';

export const listUsers = define.operation<Paths>()({
  method: 'get',
  url: '/users',
  response: responsePipeline
    .validate(validateUsers)
    .map((rows: UserDto[]) => rows.map(mapUser)),
});
```

### `src/features/users/list/domain/fc/action.ts`

```ts
import type { AppError } from '@gost-kit/common';
import type { User } from '../../../common/index.ts';

export type ListAction =
  | { type: 'EnterAction' }
  | { type: 'LoadAction' }
  | { type: 'QueryChangedAction'; payload: { query: string } }
  | { type: 'LoadedAction'; payload: { rows: User[] } }
  | { type: 'FailedAction'; payload: { errors: AppError[] } };
```

### `src/features/users/list/domain/fc/reducer.test.ts`

```ts
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { rootReducer } from '../../../../../store/reducer.ts';
import { rootState } from '../../../../../store/state.ts';
import { listState } from './state.ts';
import { user } from '../../../common/domain/entities/user.ts';

describe('listReducer', () => {
  describe('EnterAction', () => {
    const { state, effects } = rootReducer(
      rootState({
        'users-list': listState({
          query: 'old',
          rows: [user()],
        }),
      }),
      {
        scope: 'directory',
        type: 'EnterAction',
      },
    );

    test('starts a fresh opening with loading and initial query', () => {
      assert.equal(state['users-list'].status, 'loading');

      assert.equal(state['users-list'].query, '');

      assert.deepEqual(state['users-list'].rows, []);

      assert.equal(effects.length, 1);
    });
  });

  describe('LoadAction', () => {
    const before = rootState({
      'users-list': listState({
        query: 'Ada',
        rows: [user()],
      }),
    });
    const { state, effects } = rootReducer(before, {
      scope: 'directory',
      type: 'LoadAction',
    });

    test('sets loading and preserves query', () => {
      assert.equal(state['users-list'].status, 'loading');

      assert.equal(state['users-list'].query, 'Ada');

      assert.deepEqual(state['users-list'].rows, []);
    });

    test('describes API operation and result actions without execution', () => {
      assert.equal(effects.length, 1);

      const [effect] = effects;

      assert.ok(effect.type === 'ApiEffect');

      assert.equal(effect.operation.url, '/users');

      assert.equal(effect.operation.method, 'get');

      assert.ok(effect.onSuccess && effect.onError);
    });

    test('preserves input and neighbouring slices', () => {
      assert.equal(before['users-list'].status, 'idle');

      assert.equal(before['users-list'].rows.length, 1);

      assert.equal(state['users-create'], before['users-create']);

      assert.equal(state.preferences, before.preferences);
    });
  });

  describe('LoadedAction', () => {
    const { state, effects } = rootReducer(
      rootState({ 'users-list': listState({ status: 'loading' }) }),
      {
        scope: 'directory',
        type: 'LoadedAction',
        payload: { rows: [user()] },
      },
    );

    test('stores domain rows and returns no effects', () => {
      assert.equal(state['users-list'].status, 'ready');

      assert.deepEqual(state['users-list'].rows, [user()]);

      assert.deepEqual(effects, []);
    });
  });

  describe('FailedAction', () => {
    const errors = [
      {
        code: 'FAILED',
        message: 'Could not load',
        path: [],
      },
    ];
    const { state } = rootReducer(
      rootState({ 'users-list': listState({ status: 'loading' }) }),
      {
        scope: 'directory',
        type: 'FailedAction',
        payload: { errors },
      },
    );

    test('stores errors unchanged', () => {
      assert.equal(state['users-list'].status, 'error');

      assert.equal(state['users-list'].errors, errors);
    });
  });
});
```

### `src/features/users/list/domain/fc/reducer.ts`

```ts
import { createApiEffect, define } from '@gost-kit/common';
import type { RootEffect, RootState } from '../../../../../store/contracts.ts';
import { listUsers } from '../../data/api/list-users.ts';
import type { ListAction } from './action.ts';
import { listState, type ListState } from './state.ts';

const loadEffect = () =>
  createApiEffect(listUsers, {
    defaultError: {
      code: 'LIST_FAILED',
      message: 'Could not load users',
      path: [],
    },
    onSuccess: (rows) => ({
      action: 'directory/LoadedAction',
      payload: { rows },
    }),
    onError: (errors) => ({
      action: 'directory/FailedAction',
      payload: { errors },
    }),
  });

export const listReducer = define.reducer<
  ListState,
  ListAction,
  RootEffect,
  RootState
>()({
  EnterAction: () => ({
    state: {
      ...listState(),
      status: 'loading',
    },
    effects: loadEffect(),
  }),
  LoadAction: ({ state }) => ({
    state: {
      ...state,
      status: 'loading',
      rows: [],
      errors: [],
    },
    effects: loadEffect(),
  }),
  QueryChangedAction: ({ state, action }) => ({
    state: {
      ...state,
      query: action.payload.query,
    },
  }),
  LoadedAction: ({ state, action }) => ({
    state: {
      ...state,
      status: 'ready',
      rows: action.payload.rows,
      errors: [],
    },
  }),
  FailedAction: ({ state, action }) => ({
    state: {
      ...state,
      status: 'error',
      rows: [],
      errors: action.payload.errors,
    },
  }),
});
```

### `src/features/users/list/domain/fc/state.ts`

```ts
import { define, type AppError } from '@gost-kit/common';
import type { User } from '../../../common/index.ts';

export type ListState = {
  status: 'idle' | 'loading' | 'ready' | 'error';
  query: string;
  rows: User[];
  errors: AppError[];
};
export const listState = define.state<ListState>((options = {}) => ({
  status: 'idle',
  query: '',
  rows: [],
  errors: [],
  ...options,
}));
```

### `src/features/users/list/index.ts`

```ts
export { listUsers } from './data/api/list-users.ts';
export { listState } from './domain/fc/state.ts';
export type { ListState } from './domain/fc/state.ts';
export type { ListAction } from './domain/fc/action.ts';
export { listReducer } from './domain/fc/reducer.ts';
export { enterList } from './app/routing/enter.ts';
```

### `src/features/users/list/ui/components/users.presenter.test.ts`

```ts
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { listState } from '../../domain/fc/state.ts';
import { user } from '../../../common/index.ts';
import { usersPresenter } from './users.presenter.ts';

const labels = {
  loading: 'Loading users',
  empty: 'No users',
};

describe('usersPresenter', () => {
  describe('display flags', () => {
    for (const [status, expected] of [
      [
        'idle',
        {
          loading: true,
          empty: false,
          failed: false,
        },
      ],
      [
        'loading',
        {
          loading: true,
          empty: false,
          failed: false,
        },
      ],
      [
        'ready',
        {
          loading: false,
          empty: true,
          failed: false,
        },
      ],
      [
        'error',
        {
          loading: false,
          empty: false,
          failed: true,
        },
      ],
    ] as const) {
      test(`selects the display state for ${status}`, () => {
        const { loading, empty, failed } = usersPresenter({
          input: listState({
            status,
            errors: [
              {
                code: 'E',
                message: 'Failed',
                path: [],
              },
            ],
          }),
          labels,
        });

        assert.deepEqual(
          {
            loading,
            empty,
            failed,
          },
          expected,
        );
      });
    }
  });

  test('returns the complete ready view and preserves its input', () => {
    const input = listState({
      status: 'ready',
      query: 'GR',
      rows: [
        user(),
        user({
          id: '2',
          name: 'Grace',
        }),
      ],
    });
    const before = structuredClone(input);

    assert.deepEqual(
      usersPresenter({
        input,
        labels,
      }),
      {
        query: 'GR',
        loading: false,
        empty: false,
        failed: false,
        message: '',
        rows: [
          {
            key: '2',
            label: 'Grace',
          },
        ],
      },
    );

    assert.deepEqual(input, before);
  });
});
```

### `src/features/users/list/ui/components/users.presenter.ts`

```ts
import { appErrors } from '@gost-kit/common';
import type { ListState } from '../../domain/fc/state.ts';

export type UsersView = {
  query: string;
  loading: boolean;
  empty: boolean;
  failed: boolean;
  message: string;
  rows: { key: string; label: string }[];
};
export const usersPresenter = ({
  input,
  labels,
}: {
  input: ListState;
  labels: { loading: string; empty: string };
}): UsersView => {
  const rows =
    input.status === 'ready'
      ? input.rows
          .filter((row) =>
            row.name.toLowerCase().includes(input.query.trim().toLowerCase()),
          )
          .map((row) => ({
            key: row.id,
            label: row.name,
          }))
      : [];
  const loading = input.status === 'idle' || input.status === 'loading';
  const empty = input.status === 'ready' && rows.length === 0;
  const failed = input.status === 'error';
  const message = loading
    ? labels.loading
    : failed
      ? appErrors
          .getMessages({
            errors: input.errors,
            path: [],
            match: 'prefix',
          })
          .join('; ')
      : empty
        ? labels.empty
        : '';

  return {
    query: input.query,
    loading,
    empty,
    failed,
    message,
    rows,
  };
};
```

### `src/features/users/list/ui/index.ts`

```ts
export { default as ListPage } from './pages/ListPage.svelte';
```

### `src/main.ts`

```ts
import { mount } from 'svelte';
import App from './App.svelte';
import { ListPage } from './features/users/list/ui/index.ts';
import { createDemoTransport } from './demo.ts';

const target = document.getElementById('app');

if (!target) throw new Error('Missing app target');

const query = new URLSearchParams(location.search);

if (query.has('missing-provider')) mount(ListPage, { target });
else
  mount(App, {
    target,
    props: { transport: createDemoTransport(query.has('failure')) },
  });
```

### `src/shared/api/schema.ts`

```ts
// Small synthetic generated-schema equivalent; use the real generator output in applications.
export type Components = { schemas: { User: { user_id: string; full_name: string } } };
export type Paths = {
  '/users': {
    get: {
      responses: {
        200: { content: { 'application/json': Components['schemas']['User'][] } };
      };
    };
    post: {
      requestBody: { content: { 'application/json': { name: string } } };
      responses: {
        200: { content: { 'application/json': Components['schemas']['User'] } };
      };
    };
  };
};
```

### `src/shared/navigation/contracts.ts`

```ts
export type Page = 'list' | 'create';
```

### `src/store/application.ts`

```ts
// Non-Svelte integration harness: real common dispatch + existing app handlers.
import { createDispatch, type ApiClientOptions } from '@gost-kit/common';
import { rootState } from './state.ts';
import { rootReducer } from './reducer.ts';
import { createRootEffector } from './effector.ts';
import type { RootState } from './contracts.ts';
import { createPageRouter, createApplicationNavigation } from './navigation.ts';

export const createApplication = (
  transport: typeof fetch,
  onFailure?: ApiClientOptions['onFailure'],
) => {
  let state = rootState();
  const errors: unknown[] = [];
  const alerts: string[] = [];
  const bridge = createPageRouter();
  const navigation = createApplicationNavigation(bridge.router, {
    origin: 'https://app.example.invalid',
    assign: () => { throw new Error('Unexpected document navigation'); },
    replace: () => { throw new Error('Unexpected document navigation'); },
  });
  const dispatch = createDispatch({
    readState: () => state,
    writeState: (next: RootState) => {
      state = next;
    },
    reducer: rootReducer,
    effector: createRootEffector(transport, navigation, onFailure, (message) => alerts.push(message)),
    onError: (error) => {
      errors.push(error);
    },
  });

  bridge.bind(dispatch);

  return {
    get state() {
      return state;
    },
    dispatch,
    errors,
    alerts,
  };
};
```

### `src/store/context.ts`

```ts
import { createContext } from 'svelte';
import type { Store } from '@gost-kit/common';
import type { RootAction, RootState } from './contracts.ts';

export const [useStore, provideStore] = createContext<Store<RootState, RootAction>>();
```

### `src/store/contracts.ts`

```ts
import type { Paths } from '../shared/api/schema.ts';
import type { AppEffect, ScopedActions } from '@gost-kit/common';
import type { ListState, ListAction } from '../features/users/list/index.ts';
import type {
  CreateState,
  CreateAction,
} from '../features/users/create/index.ts';
import type { Page } from '../shared/navigation/contracts.ts';

export type RootState = {
  'users-list': ListState;
  'users-create': CreateState;
  navigation: { page: Page };
  preferences: { theme: 'dark' | 'light' };
};
export type AppAction =
  | { type: 'NavigateAction'; payload: { to: Page } }
  | { type: 'PageOpenedAction'; payload: { page: Page } }
  | { type: 'SetThemeAction'; payload: { theme: 'dark' | 'light' } };
export type RootAction = ScopedActions<{
  directory: ListAction;
  registration: CreateAction;
  app: AppAction;
}>;
export type RootEffect =
  AppEffect<Paths, RootAction, Page> | { type: 'AlertEffect'; message: string };
```

### `src/store/create-store.ts`

```ts
import { createStore } from '@gost-kit/svelte';
import { logger, type StoreError } from '@gost-kit/common';
import type { RootAction, RootEffect } from './contracts.ts';
import { rootState } from './state.ts';
import { rootReducer } from './reducer.ts';
import { createRootEffector } from './effector.ts';
import { createPageRouter, createApplicationNavigation } from './navigation.ts';

export const reportStoreError = (failure: StoreError<RootAction, RootEffect>): void => {
  if (failure.error instanceof Error) {
    logger.error(failure.error, { kind: failure.kind });
  } else {
    logger.error('Store execution failed', { kind: failure.kind, error: failure.error });
  }
};
export const createApplicationStore = (
  transport: typeof fetch,
  onError: (failure: StoreError<RootAction, RootEffect>) => void = reportStoreError,
) => {
  const bridge = createPageRouter();
  const navigation = createApplicationNavigation(bridge.router, window.location);
  const store = createStore({
    initState: rootState,
    reducer: rootReducer,
    effector: createRootEffector(transport, navigation),
    onError,
  });

  bridge.bind(store.dispatch);

  return store;
};
```

### `src/store/effector.ts`

```ts
import {
  createApiClient,
  createAppEffector,
  define,
  effecting,
  guard,
  type AppError,
  type ApiClientOptions,
  type NavigationAdapter,
} from '@gost-kit/common';
import type { Paths } from '../shared/api/schema.ts';
import type { Page } from '../shared/navigation/contracts.ts';
import type { RootAction, RootEffect } from './contracts.ts';

const mapErrors = (body: unknown): AppError[] => {
  if (!guard.record(body) || !guard.array(body.errors)) return [];

  return body.errors.filter(
    (item): item is AppError =>
      guard.record(item) &&
      guard.string(item.code) &&
      guard.string(item.message) &&
      guard.array(item.path) &&
      item.path.every(guard.string),
  );
};
export const createRootEffector = (
  transport: typeof fetch,
  navigation: NavigationAdapter<Page>,
  onFailure?: ApiClientOptions['onFailure'],
  onAlert: (message: string) => void = (message) => console.info(message),
) => {
  const api = createApiClient<Paths>({
    baseUrl: 'https://api.example.invalid',
    fetch: transport,
    mapErrors,
    onFailure,
  });
  const sharedHandlers = createAppEffector<Paths, RootAction, Page>({ api, navigation });
  const customHandlers = define.effector<RootAction, Extract<RootEffect, { type: 'AlertEffect' }>>({
    AlertEffect: async ({ effect }) => { onAlert(effect.message); },
  });

  return effecting<
    RootAction,
    RootEffect,
    readonly [typeof sharedHandlers, typeof customHandlers]
  >(sharedHandlers, customHandlers);
};
```

### `src/store/index.ts`

```ts
export { useStore } from './context.ts';
```

### `src/store/reducer.ts`

```ts
import { define, reducing, scope } from '@gost-kit/common';
import { listReducer } from '../features/users/list/index.ts';
import { createReducer } from '../features/users/create/index.ts';
import type { AppAction, RootAction, RootEffect, RootState } from './contracts.ts';

const appReducer = define.reducer<RootState, AppAction, RootEffect>()({
  NavigateAction: ({ action }) => ({
    effects: {
      type: 'NavigateEffect',
      target: action.payload.to,
    },
  }),
  PageOpenedAction: ({ state, action }) => ({
    state: {
      ...state,
      navigation: { page: action.payload.page },
    },
  }),
  SetThemeAction: ({ state, action }) => ({
    state: {
      ...state,
      preferences: { theme: action.payload.theme },
    },
  }),
});
export const rootReducer = reducing<RootState, RootAction, RootEffect>({
  directory: scope('users-list', listReducer),
  registration: scope('users-create', createReducer),
  app: appReducer,
});
```

### `src/store/state.ts`

```ts
import { define } from '@gost-kit/common';
import { listState } from '../features/users/list/index.ts';
import { createState } from '../features/users/create/index.ts';
import type { RootState } from './contracts.ts';

export const rootState = define.state<RootState>((options = {}) => ({
  'users-list': listState(),
  'users-create': createState(),
  navigation: { page: 'list' },
  preferences: { theme: 'dark' },
  ...options,
}));
```

### `src/App.svelte`

```svelte
<script lang="ts">
  import { onMount } from 'svelte';
  import { createApplicationStore } from './store/create-store.ts';
  import { provideStore } from './store/context.ts';
  import { ListPage } from './features/users/list/ui/index.ts';
  import { CreatePage } from './features/users/create/ui/index.ts';
  import { pagePresenter } from './app/page.presenter.ts';

  const { transport }: { transport: typeof fetch } = $props();
  const store = createApplicationStore((input, init) => transport(input, init));

  provideStore(store);

  const view = $derived(pagePresenter({ page: store.state.navigation.page }));

  onMount(() => {
    void store.dispatch('app/NavigateAction', { to: 'list' });
  });
</script>

<nav aria-label="Users navigation">
  <button onclick={() => void store.dispatch('app/NavigateAction', { to: 'list' })}
    >User list</button
  >
  <button onclick={() => void store.dispatch('app/NavigateAction', { to: 'create' })}
    >Create user</button
  >
</nav>
{#if view.list}<ListPage />{:else if view.create}<CreatePage />{/if}
```

### `src/features/users/create/ui/components/CreateUser.svelte`

```svelte
<script lang="ts">
  import { useStore } from '../../../../../store/index.ts';
  import { createPresenter } from './create.presenter.ts';

  const store = useStore();
  const view = $derived(createPresenter({ input: store.state['users-create'] }));
  const submit = (event: SubmitEvent) => {
    event.preventDefault();

    void store.dispatch('registration/SubmitAction');
  };
</script>

<form onsubmit={submit}>
  <label
    >Name <input
      value={view.name}
      disabled={view.disabled}
      oninput={(event) =>
        void store.dispatch('registration/NameChangedAction', {
          name: event.currentTarget.value,
        })}
    /></label
  >
  <button type="submit" disabled={view.disabled}>{view.button}</button>
</form>
<p data-testid="name-error">{view.nameError}</p>
<p data-testid="form-error">{view.formError}</p>
{#if view.failed}<p role="alert">{view.error}</p>{/if}
```

### `src/features/users/create/ui/pages/CreatePage.svelte`

```svelte
<script lang="ts">
  import CreateUser from '../components/CreateUser.svelte';
</script>

<h1>New user</h1>
<CreateUser />
```

### `src/features/users/list/ui/components/Users.svelte`

```svelte
<script lang="ts">
  import { useStore } from '../../../../../store/index.ts';
  import { usersPresenter } from './users.presenter.ts';

  const store = useStore();
  const labels = {
    loading: 'Loading users',
    empty: 'No users',
  };
  const view = $derived(
    usersPresenter({
      input: store.state['users-list'],
      labels,
    }),
  );
</script>

<label
  >Search <input
    value={view.query}
    oninput={(event) =>
      void store.dispatch('directory/QueryChangedAction', {
        query: event.currentTarget.value,
      })}
  /></label
>
{#if view.loading}<p>{view.message}</p>
{:else if view.failed}<p role="alert">{view.message}</p>
{:else if view.empty}<p>{view.message}</p>
{:else}
  <ul>
    {#each view.rows as row (row.key)}<li data-testid="user-row">{row.label}</li>{/each}
  </ul>
{/if}
```

### `src/features/users/list/ui/pages/ListPage.svelte`

```svelte
<script lang="ts">
  import Users from '../components/Users.svelte';
</script>

<h1>Users</h1>
<Users />
```

### `checks/contracts.types.ts`

```ts
import { createApiEffect, type DispatchAction } from '@gost-kit/common';
import { listUsers } from '../src/features/users/list/index.ts';
import { createUser } from '../src/features/users/create/index.ts';
import type { RootAction } from '../src/store/contracts.ts';

createApiEffect(createUser, {
  // @ts-expect-error operation parameters must match the selected operation
  body: { full_name: 'Ada' },
  defaultError: {
    code: 'FAILED',
    message: 'failed',
    path: [],
  },
});

createApiEffect(listUsers, {
  defaultError: {
    code: 'FAILED',
    message: 'failed',
    path: [],
  },
  onSuccess: (rows) => {
    // @ts-expect-error mapped domain data does not expose wire fields
    rows[0].user_id;

    return {
      action: 'directory/LoadedAction',
      payload: { rows },
    } satisfies DispatchAction<RootAction>;
  },
});

// @ts-expect-error namespace and action membership are checked
const invalid: RootAction = {
  scope: 'directory',
  type: 'CreatedAction',
  payload: {
    user: {
      id: '1',
      name: 'Ada',
    },
  },
};

void invalid;
```

### `checks/imports.test.ts`

```ts
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import ts from 'typescript';

// Synthetic fixture audit, not a general consumer lint framework.
const root = path.resolve('src');
const files = new Map<string, string>();
const read = (directory: string) => {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const name = path.join(directory, entry.name);

    if (entry.isDirectory()) read(name);
    else if (/\.(ts|svelte)$/.test(name) && !name.endsWith('.test.ts'))
      files.set(name, readFileSync(name, 'utf8'));
  }
};

read(root);

const audit = (sources: Map<string, string>) => {
  const errors: string[] = [];
  const graph = new Map<string, string[]>();
  const scenario = (name: string) =>
    name.match(/\/features\/users\/(list|create|update)\//)?.[1];

  for (const [name, source] of sources) {
    const text = name.endsWith('.svelte')
      ? [...source.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)]
          .map((m) => m[1])
          .join('\n')
      : source;
    const ast = ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true);
    const runtime: string[] = [];

    for (const statement of ast.statements) {
      if (
        !(ts.isImportDeclaration(statement) || ts.isExportDeclaration(statement)) ||
        !statement.moduleSpecifier ||
        !ts.isStringLiteral(statement.moduleSpecifier)
      )
        continue;

      const specifier = statement.moduleSpecifier.text;

      if (specifier.startsWith('@gost-kit/') && specifier.split('/').length > 2)
        errors.push(`${name}: private package import`);

      if (!specifier.startsWith('.')) continue;

      const target = path.resolve(path.dirname(name), specifier);

      if (!sources.has(target)) errors.push(`${name}: missing ${specifier}`);

      const from = scenario(name),
        to = scenario(target);

      if (from && to && from !== to) errors.push(`${name}: peer scenario import`);

      if (name.includes('/users/common/') && to)
        errors.push(`${name}: common depends on scenario`);

      if (name.includes('/domain/entities/') && /\/(data|fc)\//.test(target))
        errors.push(`${name}: entity dependency`);

      if (name.includes('/data/api/') && target.includes('/domain/fc/'))
        errors.push(`${name}: API depends on FC`);

      if (name.includes('/ui/') && target.includes('/data/api/'))
        errors.push(`${name}: UI depends on API operation`);

      const clause = ts.isImportDeclaration(statement)
        ? statement.importClause
        : undefined;
      const bindings = clause?.namedBindings;
      const onlyTypes = ts.isExportDeclaration(statement)
        ? statement.isTypeOnly
        : clause?.isTypeOnly ||
          (!clause?.name &&
            bindings &&
            ts.isNamedImports(bindings) &&
            bindings.elements.length > 0 &&
            bindings.elements.every((x) => x.isTypeOnly));

      if (!onlyTypes) runtime.push(target);
    }
    graph.set(name, runtime);
  }

  const done = new Set<string>(),
    active = new Set<string>();
  const visit = (name: string) => {
    if (active.has(name)) {
      errors.push(`${name}: runtime cycle`);

      return;
    }

    if (done.has(name)) return;
    active.add(name);
    for (const next of graph.get(name) ?? []) visit(next);
    active.delete(name);

    done.add(name);
  };

  for (const name of graph.keys()) visit(name);

  return errors;
};

test('concrete source imports respect scenario/API/domain boundaries without runtime cycles', () => {
  assert.deepEqual(audit(files), []);
});

test('audit detects a type-only common-to-scenario leak', () => {
  const broken = new Map(files);

  broken.set(
    path.join(root, 'features/users/common/leak.ts'),
    "import type { ListState } from '../list/index.ts';",
  );

  assert.match(audit(broken).join('\n'), /common depends on scenario/);
});

test('audit detects peer imports and runtime cycles', () => {
  const broken = new Map(files);

  broken.set(
    path.join(root, 'features/users/list/leak.ts'),
    "import { createState } from '../create/index.ts';",
  );

  broken.set(path.join(root, 'shared/a.ts'), "import './b.ts';");

  broken.set(path.join(root, 'shared/b.ts'), "import './a.ts';");

  const errors = audit(broken).join('\n');

  assert.match(errors, /peer scenario import/);

  assert.match(errors, /runtime cycle/);
});
```

### `checks/integration.test.ts`

```ts
import assert from 'node:assert/strict';
import test from 'node:test';
import type { ApiFailure } from '@gost-kit/common';
import { createApplication } from '../src/store/application.ts';

const response = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });

test('create maps DTO, navigates through app and list fetches fresh rows', async () => {
  const calls: string[] = [];
  const app = createApplication(async (request) => {
    const req = new Request(request);

    calls.push(req.method);

    if (req.method === 'POST') {
      assert.deepEqual(await req.json(), { name: 'Ada' });

      return response({
        user_id: '1',
        full_name: 'Ada',
      });
    }

    return response([
      {
        user_id: '1',
        full_name: 'Ada',
      },
    ]);
  });

  await app.dispatch('app/NavigateAction', { to: 'create' });

  await app.dispatch('registration/NameChangedAction', { name: 'Ada' });

  await app.dispatch('registration/SubmitAction');

  assert.deepEqual(calls, ['POST', 'GET']);

  assert.equal(app.state.navigation.page, 'list');

  assert.equal(app.state['users-list'].status, 'ready');

  assert.deepEqual(app.state['users-list'].rows, [
    {
      id: '1',
      name: 'Ada',
    },
  ]);

  assert.equal(app.state.preferences.theme, 'dark');

  assert.deepEqual(app.errors, []);
});

for (const sample of [
  {
    name: 'HTTP',
    body: {
      errors: [
        {
          code: 'DENIED',
          message: 'Denied',
          path: [],
        },
      ],
    },
    status: 403,
    code: 'DENIED',
  },
  {
    name: 'malformed DTO',
    body: [{ invalid: true }],
    status: 200,
    code: 'INVALID_USER_ID',
  },
  {
    name: 'invalid collection',
    body: { users: [] },
    status: 200,
    code: 'INVALID_USERS',
  },
]) {
  test(sample.name + ' becomes error state without success', async () => {
    const app = createApplication(async () => response(sample.body, sample.status));

    await app.dispatch('directory/LoadAction');

    assert.equal(app.state['users-list'].status, 'error');

    assert.equal(app.state['users-list'].errors[0].code, sample.code);

    assert.deepEqual(app.state['users-list'].rows, []);

    assert.deepEqual(app.errors, []);
  });
}

test('network failure uses the configured fallback', async () => {
  const app = createApplication(async () => {
    throw new Error('offline');
  });

  await app.dispatch('registration/NameChangedAction', { name: 'Ada' });

  await app.dispatch('registration/SubmitAction');

  assert.equal(app.state['users-create'].status, 'error');

  assert.equal(app.state['users-create'].errors[0].code, 'CREATE_FAILED');

  assert.equal(app.state.navigation.page, 'list');
});

test('both dispatch forms feed payload to reducers and invalid paths report without changing state', async () => {
  const app = createApplication(async () => response([]));

  await app.dispatch('directory/QueryChangedAction', { query: 'Ada' });

  assert.equal(app.state['users-list'].query, 'Ada');

  await app.dispatch({
    action: 'directory/QueryChangedAction',
    payload: { query: 'Grace' },
  });

  assert.equal(app.state['users-list'].query, 'Grace');

  const before = app.state;

  // Simulate untyped external input at the runtime boundary, not ordinary application code.
  await Reflect.apply(app.dispatch, undefined, ['invalid-path']);

  assert.equal(app.state, before);

  assert.equal(app.errors.length, 1);

  assert.ok(typeof app.errors[0] === 'object' && app.errors[0] !== null);

  assert.ok('kind' in app.errors[0] && app.errors[0].kind === 'dispatch');
});

test('response validation preserves field paths and does not notify the client observer', async () => {
  const observed: unknown[] = [];
  const app = createApplication(
    async () =>
      response([
        {
          user_id: '1',
          full_name: 42,
        },
      ]),
    (failure) => {
      observed.push(failure);
    },
  );

  await app.dispatch('directory/LoadAction');

  assert.equal(app.state['users-list'].status, 'error');

  assert.deepEqual(app.state['users-list'].errors, [
    {
      code: 'INVALID_FULL_NAME',
      message: 'Expected a full name',
      path: ['0', 'full_name'],
    },
  ]);

  assert.deepEqual(app.state['users-list'].rows, []);

  assert.deepEqual(observed, []);

  assert.deepEqual(app.errors, []);
});

test('client observer sees mapped HTTP errors once while the scenario is still loading', async () => {
  const errors = [
    {
      code: 'NAME_TAKEN',
      message: 'Name is taken',
      path: ['name'],
    },
  ];
  const observed: {
    kind: ApiFailure['kind'];
    status?: number;
    errors: ApiFailure['errors'];
    phase: string;
  }[] = [];
  let app: ReturnType<typeof createApplication>;

  app = createApplication(
    async () =>
      response(
        {
          errors: [
            ...errors,
            {
              code: 7,
              message: 'Malformed backend error',
              path: [],
            },
          ],
        },
        400,
      ),
    (failure) => {
      observed.push({
        kind: failure.kind,
        status: failure.status,
        errors: failure.errors,
        phase: app.state['users-create'].status,
      });
    },
  );

  await app.dispatch('registration/NameChangedAction', { name: 'Ada' });

  await app.dispatch('registration/SubmitAction');

  assert.deepEqual(observed, [
    {
      kind: 'http',
      status: 400,
      errors,
      phase: 'loading',
    },
  ]);

  assert.equal(app.state['users-create'].status, 'error');

  assert.deepEqual(app.state['users-create'].errors, errors);

  assert.equal(app.state.navigation.page, 'list');

  assert.deepEqual(app.errors, []);
});

test('invalid creation response keeps its path and prevents success navigation', async () => {
  const app = createApplication(async () =>
    response({
      user_id: '1',
      full_name: false,
    }),
  );

  await app.dispatch('app/NavigateAction', { to: 'create' });

  await app.dispatch('registration/NameChangedAction', { name: 'Ada' });

  await app.dispatch('registration/SubmitAction');

  assert.equal(app.state.navigation.page, 'create');

  assert.equal(app.state['users-create'].status, 'error');

  assert.deepEqual(app.state['users-create'].errors[0].path, ['full_name']);

  assert.equal(app.state['users-create'].errors[0].code, 'INVALID_FULL_NAME');
});
```

### `checks/reference.test.ts`

```ts
import assert from 'node:assert/strict';
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';

const parseBlocks = (source: string) => {
  const blocks = new Map<string, string>();
  let filename = '',
    body: string[] | undefined;

  for (const line of source.split('\n')) {
    const heading = line.match(/^### `([^`]+)`$/);

    if (!body && heading) filename = heading[1];

    if (/^```/.test(line)) {
      if (body) {
        assert.ok(
          filename && !blocks.has(filename),
          `missing/duplicate source path ${filename}`,
        );

        blocks.set(filename, body.join('\n'));

        body = undefined;
      } else body = [];
    } else if (body) body.push(line);
  }
  assert.ok(blocks.size > 0, 'no complete source blocks');

  return blocks;
};

const verifyListing = (directory: string, source: string) => {
  const blocks = parseBlocks(source);

  for (const [filename, text] of blocks) {
    const target = path.resolve(directory, filename);

    assert.ok(
      !path.relative(directory, target).startsWith('..'),
      'source path leaves consumer',
    );

    assert.equal(
      text.trimEnd(),
      readFileSync(target, 'utf8').trimEnd(),
      `${filename} differs from recipe`,
    );
  }

  const requireBlock = (filename: string) => {
    if (filename.startsWith('checks/') && filename.endsWith('.ts')) {
      assert.match(
        filename,
        /\.(test|types|pw)\.ts$/,
        `unclassified check file: ${filename}`,
      );
    }
    assert.ok(blocks.has(filename), `source missing from recipe: ${filename}`);
  };
  const verify = (relativeDirectory: string) => {
    for (const entry of readdirSync(path.join(directory, relativeDirectory), {
      withFileTypes: true,
    })) {
      const filename = path.posix.join(relativeDirectory, entry.name);

      if (entry.isDirectory()) verify(filename);
      else if (/\.(ts|svelte|json|html)$/.test(filename)) requireBlock(filename);
    }
  };

  verify('src');

  verify('checks');
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (
      entry.isFile() &&
      /\.(ts|json|html)$/.test(entry.name) &&
      entry.name !== 'package-lock.json'
    ) {
      requireBlock(entry.name);
    }
  }
};

const source = () =>
  readFileSync(process.env.GOST_FEATURE_EXAMPLE ?? 'users-example.md', 'utf8');

test('every complete source block matches and covers the checked consumer files', () => {
  verifyListing(process.cwd(), source());
});

for (const scenario of [
  {
    filename: 'checks/unlisted.test.ts',
    listed: false,
    diagnostic: /source missing from recipe/,
  },
  {
    filename: 'future.config.ts',
    listed: false,
    diagnostic: /source missing from recipe/,
  },
  {
    filename: 'checks/unclassified.ts',
    listed: true,
    diagnostic: /unclassified check file/,
  },
]) {
  test(`parity rejects ${scenario.filename}`, (t) => {
    const directory = mkdtempSync(path.join(tmpdir(), 'gost-listing-gate-'));

    t.after(() =>
      rmSync(directory, {
        recursive: true,
        force: true,
      }),
    );

    let listing = source();

    for (const filename of parseBlocks(listing).keys()) {
      const target = path.join(directory, filename);

      mkdirSync(path.dirname(target), { recursive: true });

      copyFileSync(path.resolve(filename), target);
    }

    const content = 'export const unused = true;';

    writeFileSync(path.join(directory, scenario.filename), content);

    if (scenario.listed)
      listing += '\n### `' + scenario.filename + '`\n\n```ts\n' + content + '\n```\n';
    assert.throws(() => verifyListing(directory, listing), scenario.diagnostic);
  });
}
```

### `checks/users.pw.ts`

```ts
import { expect, test } from '@playwright/test';

test('list reacts to intent changes and shows mapped rows', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Users' })).toBeVisible();

  await expect(page.getByTestId('user-row')).toHaveText(['Ada', 'Grace']);

  await page.getByLabel('Search').fill('Grace');

  await expect(page.getByTestId('user-row')).toHaveText(['Grace']);

  await page.getByLabel('Search').fill('missing');

  await expect(page.getByText('No users')).toBeVisible();
});

test('creation follows app navigation and opens a fresh list', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByTestId('user-row')).toHaveCount(2);

  await page.getByLabel('Search').fill('Grace');

  await page
    .getByRole('button', {
      name: 'Create user',
      exact: true,
    })
    .click();

  await expect(page.getByRole('heading', { name: 'New user' })).toBeVisible();

  await page.getByRole('button', { name: 'Save user' }).click();

  await expect(page.getByRole('alert')).toHaveText('Name is required');

  await page.getByLabel('Name', { exact: true }).fill('Linus');

  await page.getByRole('button', { name: 'Save user' }).click();

  await expect(page.getByRole('heading', { name: 'Users' })).toBeVisible();

  await expect(page.getByLabel('Search')).toHaveValue('');

  await expect(page.getByTestId('user-row')).toHaveText(['Ada', 'Grace', 'Linus']);

  await page
    .getByRole('button', {
      name: 'Create user',
      exact: true,
    })
    .click();

  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('');
});

test('API failure renders the error state', async ({ page }) => {
  await page.goto('/?failure=http');

  await expect(page.getByRole('alert')).toHaveText('Demo denied');
});

test('missing provider reports context failure without constructing a fallback', async ({
  page,
}) => {
  const error = page.waitForEvent('pageerror');

  await page.goto('/?missing-provider');

  expect((await error).message).toMatch(/missing_context|Context was not set/);
});

test('field and form errors render independently', async ({ page }) => {
  await page.goto('/');

  await page
    .getByRole('button', {
      name: 'Create user',
      exact: true,
    })
    .click();

  await page.getByLabel('Name', { exact: true }).fill('Taken');

  await page.getByRole('button', { name: 'Save user' }).click();

  await expect(page.getByTestId('name-error')).toHaveText('Choose another name');

  await expect(page.getByTestId('form-error')).toHaveText('Check the form');

  await expect(page.getByRole('heading', { name: 'New user' })).toBeVisible();
});
```

### `checks/dispatch.types.ts`

```ts
// Compile-only public dispatch contract; no widening or manual path registry.
import type { Dispatch, DispatchAction, ScopedActions } from '@gost-kit/common';
import type { RootAction } from '../src/store/contracts.ts';

const check = (dispatch: Dispatch<RootAction>) => {
  void dispatch('directory/QueryChangedAction', { query: 'Ada' });

  void dispatch({
    action: 'registration/NameChangedAction',
    payload: { name: 'Ada' },
  });

  void dispatch('directory/LoadAction');

  // @ts-expect-error required payload is missing
  void dispatch('directory/QueryChangedAction');

  // @ts-expect-error wrong payload for this namespace/action
  void dispatch('directory/QueryChangedAction', { name: 'Ada' });

  // @ts-expect-error namespace and action are correlated
  void dispatch('directory/CreatedAction', {
    user: {
      id: '1',
      name: 'Ada',
    },
  });

  void dispatch({
    // @ts-expect-error old flattened dispatch is not accepted
    scope: 'directory',
    type: 'LoadAction',
  });

  // @ts-expect-error object form also requires the declared payload
  void dispatch({ action: 'registration/NameChangedAction' });
};

type Extra = ScopedActions<{
  root:
    | { type: 'CountAction'; payload: number }
    | { type: 'RowsAction'; payload: string[] }
    | { type: 'OptionsAction'; payload: { query?: string } };
}>;

const payloadForms = (dispatch: Dispatch<Extra>) => {
  void dispatch('root/CountAction', 3);

  void dispatch({
    action: 'root/RowsAction',
    payload: ['one'],
  });

  void dispatch('root/OptionsAction');

  void dispatch({ action: 'root/OptionsAction' });

  // @ts-expect-error root namespace must be explicit
  void dispatch('CountAction', 3);

  // @ts-expect-error primitive payload must retain its type
  void dispatch('root/CountAction', 'three');

  // @ts-expect-error array payload cannot be replaced by an object
  const invalid: DispatchAction<Extra> = {
    action: 'root/RowsAction',
    payload: {},
  };

  void invalid;
};

void check;

void payloadForms;
```


### `src/features/users/common/data/validation/user.test.ts`

```ts
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { validateUser, validateUsers } from './user.ts';

describe('user response validation', () => {
  test('accepts valid user and collection without inventing nonempty-name rules', () => {
    const dto = {
      user_id: '1',
      full_name: '',
    };

    assert.deepEqual(validateUser(dto), []);

    assert.deepEqual(validateUsers([dto]), []);
  });

  test('rejects a non-object at its supplied path', () => {
    assert.deepEqual(validateUser(null, ['0']), [
      {
        code: 'INVALID_USER',
        message: 'Expected a user object',
        path: ['0'],
      },
    ]);
  });

  test('returns all invalid fields with string collection indices', () => {
    assert.deepEqual(
      validateUsers([
        {
          user_id: '1',
          full_name: 'Ada',
        },
        {
          user_id: 2,
          full_name: null,
        },
      ]),
      [
        {
          code: 'INVALID_USER_ID',
          message: 'Expected a user ID',
          path: ['1', 'user_id'],
        },
        {
          code: 'INVALID_FULL_NAME',
          message: 'Expected a full name',
          path: ['1', 'full_name'],
        },
      ],
    );
  });

  test('rejects a non-array collection at the root', () => {
    assert.deepEqual(validateUsers({ users: [] }), [
      {
        code: 'INVALID_USERS',
        message: 'Expected a user array',
        path: [],
      },
    ]);
  });
});
```


### `src/features/users/common/data/validation/user.ts`

```ts
import { appError, guard, type AppError } from '@gost-kit/common';

export const validateUser = (
  value: unknown,
  path: readonly string[] = [],
): AppError[] => {
  if (!guard.record(value)) {
    return [
      appError({
        code: 'INVALID_USER',
        message: 'Expected a user object',
        path,
      }),
    ];
  }

  const errors: AppError[] = [];

  if (!guard.string(value.user_id)) {
    errors.push(
      appError({
        code: 'INVALID_USER_ID',
        message: 'Expected a user ID',
        path: [...path, 'user_id'],
      }),
    );
  }

  if (!guard.string(value.full_name)) {
    errors.push(
      appError({
        code: 'INVALID_FULL_NAME',
        message: 'Expected a full name',
        path: [...path, 'full_name'],
      }),
    );
  }

  return errors;
};

export const validateUsers = (value: unknown): AppError[] => {
  if (!guard.array(value)) {
    return [
      appError({
        code: 'INVALID_USERS',
        message: 'Expected a user array',
        path: [],
      }),
    ];
  }

  return value.flatMap((item, index) => validateUser(item, [String(index)]));
};
```


### `checks/operation-modes.test.ts`

```ts
// Executable alternatives; the production list/create operations keep validation + mapping.
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createApiClient,
  createApiEffect,
  createApiEffector,
  define,
  responsePipeline,
  type ApiEffect,
  type AppError,
} from '@gost-kit/common';
import {
  mapUser,
  validateUsers,
  type User,
  type UserDto,
} from '../src/features/users/common/index.ts';
import type { Paths } from '../src/shared/api/schema.ts';

const dtoOnly = define.operation<Paths>()({
  method: 'get',
  url: '/users',
  response: responsePipeline.validate(validateUsers),
});
const passthrough = define.operation<Paths>()({ method: 'get', url: '/users' });
const mapperOnly = define.operation<Paths>()({
  method: 'get',
  url: '/users',
  response: responsePipeline.map((rows: UserDto[]) => rows.map(mapUser)),
});

type Action =
  | { type: 'ReceivedAction'; payload: { rows: UserDto[] | User[] } }
  | { type: 'FailedAction'; payload: { errors: AppError[] } };
type Effect = ApiEffect<Paths, Action>;

const defaultError = {
  code: 'LOAD_FAILED',
  message: 'Could not load',
  path: [],
};
const errorAction = (errors: AppError[]) =>
  ({
    action: 'root/FailedAction',
    payload: { errors },
  }) as const;
const modes: { name: string; effect: Effect; expected: UserDto[] | User[] }[] =
  [
    {
      name: 'DTO passthrough without response',
      effect: createApiEffect(passthrough, {
        defaultError,
        onError: errorAction,
        onSuccess: (rows) => ({
          action: 'root/ReceivedAction',
          payload: { rows },
        }),
      }),
      expected: [{ user_id: '1', full_name: 'Ada' }],
    },
    {
      name: 'validation-only keeps the DTO',
      effect: createApiEffect(dtoOnly, {
        defaultError,
        onError: errorAction,
        onSuccess: (rows) => ({
          action: 'root/ReceivedAction',
          payload: { rows },
        }),
      }),
      expected: [
        {
          user_id: '1',
          full_name: 'Ada',
        },
      ],
    },
    {
      name: 'mapper-only returns domain entities',
      effect: createApiEffect(mapperOnly, {
        defaultError,
        onError: errorAction,
        onSuccess: (rows) => ({
          action: 'root/ReceivedAction',
          payload: { rows },
        }),
      }),
      expected: [
        {
          id: '1',
          name: 'Ada',
        },
      ],
    },
  ];

for (const { name, effect, expected } of modes) {
  test(name, async () => {
    const actions: unknown[] = [];
    const api = createApiClient<Paths>({
      baseUrl: 'https://api.example.invalid',
      fetch: async () =>
        Response.json([
          {
            user_id: '1',
            full_name: 'Ada',
          },
        ]),
    });

    await createApiEffector<Paths, Action>(api).ApiEffect({
      effect,
      dispatch: async (...args) => {
        actions.push(args[0]);
      },
    });

    assert.deepEqual(actions, [
      {
        action: 'root/ReceivedAction',
        payload: { rows: expected },
      },
    ]);
  });
}
```


### `checks/request.types.ts`

```ts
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


### `checks/request.test.ts`

```ts
import assert from 'node:assert/strict';
import test from 'node:test';
import { createApiEffector, type ApiFailure } from '@gost-kit/common';
import {
  createConfigured,
  createPlain,
  input,
  makePublish,
  type AppPaths,
  type Action,
} from './request.types.ts';

for (const configured of [true, false]) {
  for (const override of [false, true]) {
    test(`prepared request: configured=${configured}, override=${override}`, async () => {
      const events: string[] = [];
      let observedRequest: Request | undefined;
      const transport = async (request: Request) => {
        events.push('fetch');

        assert.equal(request, observedRequest);

        assert.equal(request.headers.get('X-Request-Id'), 'request-1');

        assert.equal(request.headers.get('X-CSRF'), '1');

        assert.equal(
          request.headers.get('Origin'),
          configured ? null : 'https://app.example.invalid',
        );

        assert.equal(request.url, 'https://api.example.invalid/reports/one');

        assert.deepEqual(await request.json(), input.body);

        return Response.json(true);
      };
      const controller = new AbortController();
      const options = {
        fetch: override
          ? async () => {
              throw Error('wrong transport');
            }
          : transport,
        onRequest: ({ request }: { request: Request }): undefined => {
          events.push('hook');

          observedRequest = request;

          assert.equal(request.signal.aborted, false);

          assert.equal(request.headers.get('Idempotency-Key'), 'attempt-1');

          request.headers.set('X-Request-Id', 'request-1');
        },
      };
      const requestOptions = {
        signal: controller.signal,
        ...(override ? { fetch: transport } : {}),
      };
      const result = configured
        ? await createConfigured(options).request('post', '/reports/{id}', {
            ...input,
            ...requestOptions,
          })
        : await createPlain(options).request('post', '/reports/{id}', {
            ...input,
            ...requestOptions,
            params: {
              ...input.params,
              header: {
                ...input.params.header,
                Origin: 'https://app.example.invalid',
                'X-CSRF': '1',
              },
            },
          });

      assert.deepEqual(result, { type: 'ok', data: true });

      assert.deepEqual(events, ['hook', 'fetch']);

      controller.abort();

      assert.equal(observedRequest?.signal.aborted, true);
    });
  }
  for (const aborted of [false, true]) {
    test(`hook error skips transport: configured=${configured}, aborted=${aborted}`, async () => {
      let sent = 0;
      const observed: ApiFailure[] = [];
      const controller = new AbortController();

      if (aborted) controller.abort();

      const api = (configured ? createConfigured : createPlain)({
        fetch: async () => {
          sent++;

          return Response.json(true);
        },
        onRequest: () => {
          throw Error('hook');
        },
        onFailure: (failure) => observed.push(failure),
      });
      const result = await api.request('post', '/reports/{id}', {
        ...input,
        params: {
          ...input.params,
          header: {
            ...input.params.header,
            Origin: 'https://app.example.invalid',
            'X-CSRF': '1',
          },
        },
        signal: controller.signal,
      });

      assert.equal(sent, 0);

      assert.ok(result.type === 'error');

      assert.equal(result.error.kind, aborted ? 'aborted' : 'network');

      assert.deepEqual(observed, [result.error]);
    });
  }
}
test('configured operation uses derived schema through the real API handler', async () => {
  const actions: unknown[] = [];
  const api = createConfigured({ fetch: async () => Response.json(true) });

  await createApiEffector<AppPaths, Action>(api).ApiEffect({
    effect: makePublish(),
    dispatch: async (...args) => {
      actions.push(args[0]);
    },
  });

  assert.deepEqual(actions, [
    { action: 'root/PublishedAction', payload: { published: true } },
  ]);
});
```

### `checks/navigation.test.ts`

```ts
import assert from 'node:assert/strict';
import test from 'node:test';
import { createDispatch, createNavigationAdapter, type NavigationLocation } from '@gost-kit/common';
import { createApplicationNavigation, createPageRouter } from '../src/store/navigation.ts';
import { createRootEffector } from '../src/store/effector.ts';
import type { RootAction, RootEffect } from '../src/store/contracts.ts';

const environment = (origin = 'https://app.example.invalid') => {
  const calls: string[][] = [];
  const location = {
    origin,
    assign: (url) => { calls.push(['assign', String(url)]); },
    replace: (url) => { calls.push(['document-replace', String(url)]); },
  } satisfies NavigationLocation;
  const router = {
    push: async (path: string) => { calls.push(['push', path]); },
    replace: async (path: string) => { calls.push(['router-replace', path]); },
  };

  return { calls, location, router };
};

test('router defaults to push and replace selects replace', async () => {
  const env = environment();
  const navigation = createApplicationNavigation(env.router, env.location);

  await navigation({ type: 'NavigateEffect', target: 'list' });

  await navigation({ type: 'NavigateEffect', mode: 'router', target: 'create', replace: true });

  assert.deepEqual(env.calls, [['push', '/users'], ['router-replace', '/users/create']]);

  // Untyped external input exercises the runtime guard, not normal typed usage.
  await assert.rejects(Reflect.apply(navigation, undefined, [{ type: 'NavigateEffect', target: 'missing' }]), /Unknown navigation target/);
});

test('document resolves relative and absolute targets before exact allowlist matching', async () => {
  const env = environment();
  const navigation = createApplicationNavigation(env.router, env.location, ['/api/auth/login?next=users#start']);

  await navigation({ type: 'NavigateEffect', mode: 'document', target: '/api/auth/login?next=users#start' });

  await navigation({ type: 'NavigateEffect', mode: 'document', target: 'https://app.example.invalid/api/auth/login?next=users#start', replace: true });

  assert.deepEqual(env.calls, [
    ['assign', 'https://app.example.invalid/api/auth/login?next=users#start'],
    ['document-replace', 'https://app.example.invalid/api/auth/login?next=users#start'],
  ]);
  for (const target of ['/api/auth/login?next=other#start', '/api/auth/login?next=users#other', 'https://other.invalid/api/auth/login?next=users#start']) {
    await assert.rejects(async () => navigation({ type: 'NavigateEffect', mode: 'document', target }));
  }
  assert.equal(env.calls.length, 2);
});

test('omitted and empty allowlists deny same-origin; invalid schemes and malformed targets deny execution', async () => {
  for (const allowed of [undefined, []]) {
    const env = environment();
    const navigation = createApplicationNavigation(env.router, env.location, allowed);

    await assert.rejects(async () => navigation({ type: 'NavigateEffect', mode: 'document', target: '/users' }));

    assert.deepEqual(env.calls, []);
  }

  const env = environment();
  const navigation = createApplicationNavigation(env.router, env.location, ['javascript:alert(1)', 'ftp://example.invalid/file']);

  for (const target of ['javascript:alert(1)', 'ftp://example.invalid/file', 'https://[']) {
    await assert.rejects(async () => navigation({ type: 'NavigateEffect', mode: 'document', target }));
  }
  assert.deepEqual(env.calls, []);

  assert.throws(() => createApplicationNavigation(env.router, env.location, ['https://[']));
});

test('adapter captures route paths, origin and normalized allowlist at construction', async () => {
  const env = environment();
  const routes = { home: { path: '/first' } };
  const allowedDocumentUrls = ['/permitted'];
  const navigation = createNavigationAdapter({ ...env, routes, allowedDocumentUrls });

  routes.home.path = '/later';

  env.location.origin = 'https://other.invalid';

  allowedDocumentUrls.push('/new');

  await navigation({ type: 'NavigateEffect', target: 'home' });

  await navigation({ type: 'NavigateEffect', mode: 'document', target: '/permitted' });

  await assert.rejects(async () => navigation({ type: 'NavigateEffect', mode: 'document', target: '/new' }));

  assert.deepEqual(env.calls, [['push', '/first'], ['assign', 'https://app.example.invalid/permitted']]);
});

test('per-instance bridge refuses calls before binding and awaits public list initialization', async () => {
  const bridge = createPageRouter();

  await assert.rejects(bridge.router.push('/users'), /not bound/);

  const calls: unknown[] = [];
  let release!: () => void;
  const gate = new Promise<void>((resolve) => { release = resolve; });

  bridge.bind(async (...args) => { calls.push(args);

 if (calls.length === 2) await gate; });

  let complete = false;
  const pending = bridge.router.replace('/users').then(() => { complete = true; });

  await new Promise((resolve) => setImmediate(resolve));

  assert.deepEqual(calls, [
    ['app/PageOpenedAction', { page: 'list' }],
    [{ action: 'directory/EnterAction' }],
  ]);

  assert.equal(complete, false);

  release();

 await pending;

  assert.equal(complete, true);

  assert.throws(() => bridge.bind(async () => {}), /already bound/);

  await assert.rejects(bridge.router.push('/unknown'), /Unknown page path/);

  const other = createPageRouter();

  await assert.rejects(other.router.push('/users'), /not bound/);
});

test('shared app effector executes custom alerts and forwarded actions and reports rejected navigation', async () => {
  const env = environment();
  const error = new Error('router rejected', { cause: new Error('history unavailable') });
  const navigation = createApplicationNavigation({ ...env.router, push: async () => { throw error; } }, env.location);
  const alerts: string[] = [], failures: unknown[] = [];
  const effector = createRootEffector(async () => Response.json([]), navigation, undefined, (message) => alerts.push(message));
  const actions: unknown[] = [];

  await effector({ type: 'AlertEffect', message: 'Saved' }, async (...args) => { actions.push(args); });

  await effector({ type: 'DispatchActionEffect', action: { action: 'app/SetThemeAction', payload: { theme: 'light' } } }, async (...args) => { actions.push(args); });

  assert.deepEqual(alerts, ['Saved']);

  assert.deepEqual(actions, [[{ action: 'app/SetThemeAction', payload: { theme: 'light' } }]]);

  const run = async (effect: RootEffect) => {
    const dispatch = createDispatch<number, RootAction, RootEffect>({
      readState: () => 0, writeState: () => {}, reducer: (state) => ({ state, effects: [effect] }),
      effector, onError: (failure) => { failures.push(failure); },
    });

    await dispatch('app/SetThemeAction', { theme: 'light' });
  };

  await run({ type: 'NavigateEffect', target: 'list' });

  assert.equal((failures[0] as { error: unknown }).error, error);

  await run({ type: 'NavigateEffect', mode: 'document', target: '/denied' });

  // JSON deliberately simulates untyped input to verify runtime target rejection.
  await run(JSON.parse('{"type":"NavigateEffect","target":"missing"}'));

  assert.equal(failures.length, 3);

  assert.ok(failures.every((failure) => (failure as { kind: string }).kind === 'effect'));
});
```

### `checks/navigation.types.ts`

```ts
import type { NavigateEffect, DispatchActionEffect } from '@gost-kit/common';
import type { RootAction, RootEffect } from '../src/store/contracts.ts';
import type { Page } from '../src/shared/navigation/contracts.ts';

const navigation = { type: 'NavigateEffect', target: 'list', mode: 'router', replace: true } satisfies RootEffect;
const document = { type: 'NavigateEffect', mode: 'document', target: '/api/auth/login' } satisfies RootEffect;
const forwarded = { type: 'DispatchActionEffect', action: { action: 'app/SetThemeAction', payload: { theme: 'light' } } } satisfies RootEffect;
// @ts-expect-error router targets are named application routes
const invalidTarget = { type: 'NavigateEffect', target: 'unknown' } satisfies NavigateEffect<Page>;
// @ts-expect-error legacy to is not a published navigation field
const legacyEffect = { type: 'NavigateEffect', to: 'list' } satisfies NavigateEffect<Page>;
// @ts-expect-error forwarded action retains payload constraints
const invalidForward = { type: 'DispatchActionEffect', action: { action: 'app/SetThemeAction', payload: { theme: 42 } } } satisfies DispatchActionEffect<RootAction>;

void [navigation, document, forwarded, invalidTarget, legacyEffect, invalidForward];
```

### `checks/reporter.test.ts`

```ts
import assert from 'node:assert/strict';
import test from 'node:test';
import { logger } from '@gost-kit/common';
import { reportStoreError } from '../src/store/create-store.ts';

test('common reporter sends the original Error, cause and context to logger.error', (t) => {
  const calls: unknown[][] = [];

  t.mock.method(logger, 'error', (...args: unknown[]) => { calls.push(args); });

  const cause = new Error('history unavailable');
  const error = new Error('navigation failed', { cause });

  reportStoreError({
    kind: 'effect',
    action: { scope: 'app', type: 'SetThemeAction', payload: { theme: 'light' } },
    effect: { type: 'NavigateEffect', target: 'list' },
    error,
  });

  assert.equal(calls.length, 1);

  assert.equal(calls[0][0], error);

  assert.equal((calls[0][0] as Error).cause, cause);

  assert.deepEqual(calls[0][1], { kind: 'effect' });
});
```

### `src/store/navigation.ts`

```ts
import { createNavigationAdapter, type Dispatch, type NavigationLocation, type NavigationRouter } from '@gost-kit/common';
import { enterList } from '../features/users/list/index.ts';
import { enterCreate } from '../features/users/create/index.ts';
import type { RootAction } from './contracts.ts';

export const routes = {
  list: { path: '/users' },
  create: { path: '/users/create' },
};

// Per-instance bridge for this synthetic page switcher, not a real URL router.
export const createPageRouter = () => {
  let dispatch: Dispatch<RootAction> | undefined;
  const open = async (path: string) => {
    if (!dispatch) throw new Error('Page router is not bound to a store');

    const page = path === routes.list.path ? 'list' : path === routes.create.path ? 'create' : undefined;

    if (!page) throw new Error(`Unknown page path: ${path}`);
    await dispatch('app/PageOpenedAction', { page });

    await dispatch(page === 'list' ? enterList() : enterCreate());
  };

  return {
    router: { push: open, replace: open } satisfies NavigationRouter,
    bind(value: Dispatch<RootAction>) {
      if (dispatch) throw new Error('Page router is already bound');
      dispatch = value;
    },
  };
};

export const createApplicationNavigation = (
  router: NavigationRouter,
  location: NavigationLocation,
  allowedDocumentUrls: readonly string[] = [],
) => createNavigationAdapter({ routes, router, location, allowedDocumentUrls });
```
