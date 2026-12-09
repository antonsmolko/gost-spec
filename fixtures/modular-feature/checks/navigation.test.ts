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
