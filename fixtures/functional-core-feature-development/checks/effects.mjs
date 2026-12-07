import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createApplicationEffector } from '../dist/app/effector.js';

const setup = (push = async () => {}) => {
  const paths = [];
  const alerts = [];
  const effector = createApplicationEffector({
    fetch: async () => Response.json([]),
    router: {
      push: async (path) => { paths.push(['push', path]); await push(); },
      replace: async (path) => { paths.push(['replace', path]); },
    },
    location: {
      origin: 'https://app.example.invalid',
      assign: () => { throw new Error('unexpected document navigation'); },
      replace: () => { throw new Error('unexpected document navigation'); },
    },
  }, alerts);
  return { paths, alerts, effector };
};

test('application composition executes published navigation and custom alerts', async () => {
  const app = setup();
  const dispatch = async () => {};
  await app.effector({ type: 'NavigateEffect', target: 'home' }, dispatch);
  await app.effector({ type: 'NavigateEffect', target: 'home', replace: true }, dispatch);
  await app.effector({ type: 'AlertEffect', message: 'Saved' }, dispatch);
  assert.deepEqual(app.paths, [['push', '/'], ['replace', '/']]);
  assert.deepEqual(app.alerts, ['Saved']);
});

test('forwarded action retains payload and awaits dispatch', async () => {
  const app = setup();
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  const actions = [];
  let complete = false;
  const action = { action: 'root/SetThemeAction', payload: { theme: 'light' } };
  const pending = app.effector({ type: 'DispatchActionEffect', action }, async (value) => {
    actions.push(value);
    await gate;
  }).then(() => { complete = true; });
  await Promise.resolve();
  assert.deepEqual(actions, [action]);
  assert.equal(complete, false);
  release();
  await pending;
  assert.equal(complete, true);
});

test('navigation awaits router completion and preserves a rejected Error', async () => {
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  const app = setup(() => gate);
  let complete = false;
  const pending = app.effector({ type: 'NavigateEffect', target: 'home' }, async () => {})
    .then(() => { complete = true; });
  await Promise.resolve();
  assert.equal(complete, false);
  release();
  await pending;
  assert.equal(complete, true);
  const error = new Error('router rejected', { cause: new Error('history unavailable') });
  const failing = setup(async () => { throw error; });
  await assert.rejects(failing.effector({ type: 'NavigateEffect', target: 'home' }, async () => {}),
    (actual) => actual === error);
});
