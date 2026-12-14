import assert from 'node:assert/strict';
import test, { type TestContext } from 'node:test';
import { invalidCredentials, loginFailed, redirect, reportStoreError } from './logging.ts';

const capture = (t: TestContext) => {
  const calls: unknown[][] = [];
  t.mock.method(console, 'error', (...args: unknown[]) => { calls.push(args); });
  return calls;
};

const output = (message: string, context: object) => [
  '❗ %c%s', 'color:red;font-weight:bold', message, context,
];

const secret = 'CANARY';
const error = new URIError(secret, { cause: new Error(secret, { cause: { token: secret } }) });
error.name = error.stack = secret;

test('login selects method/status and constructing an error adds no record', (t) => {
  const calls = capture(t);
  const request = {
    method: 'POST', url: '/?token=CANARY', password: secret, email: secret,
    headers: { authorization: secret, cookie: secret }, body: secret,
  };
  const response = { status: 401, body: secret };
  assert.throws(invalidCredentials, { message: '[auth] Invalid credentials' });
  assert.deepEqual(calls, []);
  loginFailed(request, response);
  const message = '[auth] [login] Request failed';
  assert.deepEqual(calls, [output(message, { method: 'POST', status: 401 })]);
  for (const status of [secret, 99, 600, 200.1, undefined]) {
    loginFailed({ method: secret }, { status });
  }
  assert.deepEqual(calls.slice(1), Array(5).fill(output(message, {})));
});

test('one redirect record per failure, including an unknown throw', async (t) => {
  const calls = capture(t);
  const { proxy, revoke } = Proxy.revocable({}, {});
  revoke();
  for (const cause of [error, { name: secret, stack: secret }, null, proxy]) {
    await redirect('/?token=CANARY', async () => { throw cause; });
  }
  assert.deepEqual(calls, ['URIError', 'unknown', 'unknown', 'unknown'].map((cause) =>
    output('[routing/create-router-conditions] Failed to redirect', { cause })));
});

test('store selects only verified labels and handles failures without actions', (t) => {
  const calls = capture(t);
  const action = { type: 'Submit', payload: secret, state: secret };
  const effect = { type: 'Send', payload: secret };
  for (const kind of ['readState', 'reducer', 'writeState'] as const) {
    reportStoreError({ kind, action, error });
  }
  reportStoreError({ kind: 'effect', action, effect, error });
  reportStoreError({ kind: 'effect', action: { type: secret }, effect: { type: secret }, error });
  reportStoreError({ kind: 'reset', error });
  reportStoreError({ kind: 'dispatch', path: secret, error: new TypeError(secret) });
  assert.deepEqual(calls, [
    { kind: 'readState', action: 'Submit' },
    { kind: 'reducer', action: 'Submit' },
    { kind: 'writeState', action: 'Submit' },
    { kind: 'effect', action: 'Submit', effect: 'Send' },
    { kind: 'effect', action: 'unknown', effect: 'unknown' },
    { kind: 'reset' },
    { kind: 'dispatch' },
  ].map((context) => output('[store] Execution failed', context)));
});
