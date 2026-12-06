import assert from 'node:assert/strict';
import test from 'node:test';
import { appErrors, createApiClient } from '@gost-kit/common';
import {
  fieldError,
  makeValidated,
  makeValidationOnly,
  makeMapped,
  makeDto,
  validatedOperation,
  validationHandlers,
} from '../dist/checks/validation.js';

const execute = async (effect, fetch, onFailure) => {
  const actions = [];
  await validationHandlers(fetch, onFailure).ApiEffect({
    effect,
    dispatch: async (action) => {
      actions.push(action);
    },
  });
  return actions;
};
test('validator errors preserve details, skip mapper/success and are outside client observation', async () => {
  let mapped = 0;
  const observed = [];
  const operation = validatedOperation(
    () => [fieldError],
    () => {
      mapped++;
      return { name: 'unexpected' };
    },
  );
  const actions = await execute(
    makeValidated(operation),
    async () => Response.json({ full_name: 7 }),
    (failure) => observed.push(failure),
  );
  assert.equal(mapped, 0);
  assert.deepEqual(observed, []);
  assert.deepEqual(actions, [
    {
      action: 'root/FailedAction',
      payload: {
        errors: [fieldError],
        failure: {
          kind: 'contract',
          errors: [fieldError],
        },
      },
    },
  ]);
});
for (const [name, effect, expected] of [
  ['validated mapping', makeValidated(), { name: 'Ada' }],
  ['DTO without response', makeDto(), { full_name: 'Ada' }],
  ['validation only', makeValidationOnly(), { full_name: 'Ada' }],
  ['mapper-only', makeMapped(), { name: 'Ada' }],
]) {
  test(name + ' retains its result contract', async () => {
    assert.deepEqual(
      await execute(effect, async () => Response.json({ full_name: 'Ada' })),
      [
        {
          action: 'root/ReceivedAction',
          payload: { data: expected },
        },
      ],
    );
  });
}
for (const [name, operation] of [
  [
    'validator throw',
    validatedOperation(() => {
      throw new Error('invalid');
    }),
  ],
  [
    'mapper rejection',
    validatedOperation(
      () => [],
      async () => {
        throw new Error('invalid');
      },
    ),
  ],
]) {
  test(name + ' uses contract/default error without client notification', async () => {
    const observed = [];
    const [action] = await execute(
      makeValidated(operation),
      async () => Response.json({ full_name: 'Ada' }),
      (failure) => observed.push(failure),
    );
    assert.equal(action.action, 'root/FailedAction');
    assert.equal(action.payload.failure.kind, 'contract');
    assert.deepEqual(action.payload.failure.errors, []);
    assert.equal(action.payload.errors[0].code, 'LOAD_FAILED');
    assert.deepEqual(observed, []);
  });
}
for (const [kind, fetch] of [
  ['http', async () => Response.json({}, { status: 400 })],
  [
    'network',
    async () => {
      throw new Error('offline');
    },
  ],
  [
    'aborted',
    async () => {
      throw new DOMException('stop', 'AbortError');
    },
  ],
  [
    'contract',
    async () => new Response('not JSON', { headers: { 'content-type': 'text/plain' } }),
  ],
]) {
  test(
    kind + ' notifies once before the error callback and skips validation',
    async () => {
      const observed = [];
      let validations = 0;
      const [action] = await execute(
        makeValidated(
          validatedOperation(() => {
            validations++;
            return [];
          }),
        ),
        fetch,
        (failure) => observed.push(failure),
      );
      assert.equal(validations, 0);
      assert.equal(observed.length, 1);
      assert.equal(observed[0], action.payload.failure);
      assert.equal(action.payload.failure.kind, kind);
    },
  );
}
test('throwing observer reports without replacing result; throwing mapErrors still rejects', async () => {
  const calls = [];
  const original = console.error;
  console.error = (...args) => {
    calls.push(args);
  };
  try {
    const api = createApiClient({
      baseUrl: 'https://api.example.invalid',
      fetch: async () => Response.json({}, { status: 400 }),
      onFailure: () => {
        throw new Error('observer');
      },
    });
    assert.equal((await api.request('get', '/user')).error.kind, 'http');
    assert.equal(calls.length, 1);
  } finally {
    console.error = original;
  }
  const error = new Error('mapper');
  let observed = 0;
  const api = createApiClient({
    baseUrl: 'https://api.example.invalid',
    fetch: async () => Response.json({}, { status: 400 }),
    mapErrors: () => {
      throw error;
    },
    onFailure: () => {
      observed++;
    },
  });
  await assert.rejects(api.request('get', '/user'), (actual) => actual === error);
  assert.equal(observed, 0);
});
test('appErrors distinguishes exact, prefix, string indices and missing messages', () => {
  const errors = [
    fieldError,
    {
      code: 'ROW',
      message: 'Row detail',
      path: ['items', '0', 'name'],
    },
    {
      code: 'FORM',
      message: 'Form error',
      path: [],
    },
    {
      code: 'EMPTY',
      message: '',
      path: ['empty'],
    },
  ];
  assert.deepEqual(
    appErrors.get({
      errors,
      path: [],
    }),
    [errors[2]],
  );
  assert.deepEqual(
    appErrors.getMessages({
      errors,
      path: ['items', '0'],
      match: 'prefix',
    }),
    ['Row detail'],
  );
  assert.deepEqual(
    appErrors.getMessages({
      errors,
      path: ['items', '0'],
    }),
    [],
  );
  assert.deepEqual(
    appErrors.get({
      errors,
      path: [],
      match: 'prefix',
    }),
    errors,
  );
  assert.equal(
    appErrors.getOne({
      errors,
      path: ['missing'],
    }),
    undefined,
  );
  assert.equal(
    appErrors.getMessage({
      errors,
      path: ['missing'],
    }),
    undefined,
  );
  assert.equal(
    appErrors.getMessage({
      errors,
      path: ['empty'],
    }),
    '',
  );
});
