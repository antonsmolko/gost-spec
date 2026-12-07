import assert from 'node:assert/strict';
import { loadStaff } from '../dist/app/api.js';
import { createApplication, reducer } from '../dist/application.js';

const createTestApplication = (dependencies) => createApplication({
  ...dependencies,
  router: { push: async () => {}, replace: async () => {} },
  location: {
    origin: 'https://app.example.invalid',
    assign: () => { throw new Error('unexpected document navigation'); },
    replace: () => { throw new Error('unexpected document navigation'); },
  },
});

const freeze = (value) => {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
};
const wireRows = [
  {
    staff_id: 1,
    full_name: 'Ada',
  },
];
const rows = [
  {
    id: '1',
    name: 'Ada',
  },
];
let calls = 0;
let resolveLoad;
const app = createTestApplication({
  fetch: async (request) => {
    calls++;
    assert.equal(request.method, 'GET');
    assert.equal(request.url, 'https://api.example.invalid/staff');
    return new Promise((resolve) => {
      resolveLoad = resolve;
    });
  },
});
const before = freeze(app.readState());
assert.ok(before.staff, 'requested staff feature is missing');
assert.equal(before.staff.status, 'idle');
const commit = reducer(before, {
  scope: 'directory',
  type: 'LoadStaffAction',
});
assert.equal(calls, 0, 'pure reducer must not perform I/O');
assert.equal(commit.state.staff.status, 'loading');
assert.deepEqual(commit.state.staff.rows, []);
assert.deepEqual(commit.state.preferences, before.preferences);
assert.deepEqual(commit.state.audit, before.audit);
assert.equal(commit.effects.length, 1);
assert.equal(
  commit.effects[0].type,
  'ApiEffect',
  'feature must reuse the application API effect',
);
assert.equal(commit.effects[0].operation.method, 'get');
assert.equal(commit.effects[0].operation.url, '/staff');
assert.equal(
  commit.effects[0].operation,
  loadStaff,
  'effect must reference the existing typed operation',
);
assert.deepEqual(commit.effects[0].onSuccess(rows), {
  action: 'directory/StaffLoadedAction',
  payload: { rows },
});
const apiErrors = [
  {
    code: 'OFFLINE',
    message: 'offline',
    path: ['staff'],
  },
];
assert.deepEqual(
  commit.effects[0].onError(apiErrors, {
    kind: 'http',
    status: 422,
    errors: apiErrors,
  }),
  {
    action: 'directory/StaffFailedAction',
    payload: { errors: apiErrors },
  },
);
assert.equal(before.staff.status, 'idle');
const pending = app.dispatch('directory/LoadStaffAction');
assert.equal(app.readState().staff.status, 'loading');
assert.equal(calls, 1);
resolveLoad(Response.json(wireRows));
await pending;
assert.equal(app.readState().staff.status, 'ready');
assert.deepEqual(app.readState().staff.rows, rows);
assert.deepEqual(app.errors, []);
await app.dispatch('root/SetThemeAction', { theme: 'light' });
assert.equal(app.readState().preferences.theme, 'light');
assert.deepEqual(app.readState().staff.rows, rows);
assert.deepEqual(app.readState().audit, { marker: 'keep' });
const failed = createTestApplication({
  fetch: async () => Response.json({ errors: apiErrors }, { status: 422 }),
});
await failed.dispatch('directory/LoadStaffAction');
assert.equal(failed.readState().staff.status, 'error');
assert.deepEqual(failed.readState().staff.errors, apiErrors);
assert.deepEqual(failed.alerts, ['offline']);
assert.deepEqual(failed.errors, []);
for (const fetch of [
  async () => {
    throw new Error('offline');
  },
  async () => Response.json({}, { status: 500 }),
  async () =>
    new Response('ok', {
      status: 200,
      headers: { 'content-type': 'text/plain' },
    }),
  async () => {
    throw new DOMException('aborted', 'AbortError');
  },
  async () => Response.json(null), // mapper rejects invalid collection; contract failure
]) {
  const fallback = createTestApplication({ fetch });
  await fallback.dispatch('directory/LoadStaffAction');
  assert.equal(fallback.readState().staff.status, 'error');
  assert.deepEqual(fallback.readState().staff.errors, [commit.effects[0].defaultError]);
  assert.deepEqual(fallback.alerts, [commit.effects[0].defaultError.message]);
  assert.deepEqual(fallback.errors, []);
}
console.log(
  'FC feature probes passed: pure transitions, full state, scoped routing, effects/results, existing global handler and neighbours',
);
