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
