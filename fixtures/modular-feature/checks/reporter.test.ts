import assert from 'node:assert/strict';
import test from 'node:test';
import { reportStoreError } from '../src/store/create-store.ts';

test('reporter selects a stage without forwarding exceptions or arbitrary throws', (t) => {
  const calls: unknown[][] = [];

  t.mock.method(console, 'error', (...args: unknown[]) => { calls.push(args); });

  const error = new Error('CANARY', { cause: new Error('CANARY', { cause: 'CANARY' }) });

  error.name = error.stack = 'CANARY';

  reportStoreError({
    kind: 'effect',
    action: { scope: 'app', type: 'SetThemeAction', payload: { theme: 'light' } },
    effect: { type: 'NavigateEffect', target: 'list' },
    error,
  });

  reportStoreError({ kind: 'reset', error: { state: 'CANARY' } });

  assert.deepEqual(calls, ['effect', 'reset'].map((kind) => [
    '❗ %c%s', 'color:red;font-weight:bold', '[store] Execution failed', { kind },
  ]));
});
