import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { cp, mkdtemp, mkdir, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';
import { createStoreBoundaryPolicies } from '@gost-kit/eslint-config';
import { createStoreBoundaryPolicies as sveltePolicies } from '@gost-kit/eslint-config-svelte';
import { createBoundaryConfig } from '../eslint.config.mjs';

const sourceRoot = dirname(dirname(fileURLToPath(import.meta.url)));
let root;
let eslint;

const instance = (options) => {
  return new ESLint({ cwd: root, overrideConfigFile: true, overrideConfig: createBoundaryConfig(root, options) });
};

before(async () => {
  root = await realpath(await mkdtemp(join(tmpdir(), 'gost-boundaries-consumer-')));
  await cp(join(sourceRoot, 'src'), join(root, 'src'), { recursive: true });
  await cp(join(sourceRoot, 'e2e'), join(root, 'e2e'), { recursive: true });
  await cp(join(sourceRoot, 'tsconfig.json'), join(root, 'tsconfig.json'));
  eslint = instance();
});

after(async () => {
  await rm(root, { recursive: true, force: true });
});

const lint = async (file, source, runner = eslint) => {
  const filePath = join(root, file);
  await mkdir(dirname(filePath), { recursive: true });
  await writeFile(filePath, source);
  const results = await runner.lintFiles([filePath]);
  assert.equal(results.length, 1);
  const [result] = results;
  assert.equal(result.fatalErrorCount, 0, JSON.stringify(result.messages));
  return result.messages;
};

const assertAccess = async (file, source, allowed, runner) => {
  const messages = await lint(file, source, runner);
  if (allowed) {
    assert.deepEqual(messages, []);
  } else {
    assert.ok(messages.length > 0, `Expected a boundary rejection: ${file} ${source}`);
    assert.ok(messages.every((message) => {
      return message.ruleId === 'boundaries/dependencies' && message.severity === 2;
    }), JSON.stringify(messages));
  }
};

for (const [file, source] of [
  ['src/features/users/User.view.ts', 'import { useStore } from "$store";'],
  ['src/features/users/User.view.ts', 'import { useStore } from "../../store";'],
  ['src/features/users/User.svelte', '<script lang="ts">import { useStore } from "$store"; const store = useStore();</script><p>{store.state.count}</p>'],
  ['src/features/users/check.mdw.ts', 'import type { RootStore } from "$store";'],
  ['src/features/users/check.mdw.ts', 'import type { RootStore } from "../../store";'],
  ['src/features/users/domain/fc/reducer.ts', 'import type { RootState } from "$store/fc/state";'],
  ['src/features/users/domain/fc/reducer.test.ts', 'import { rootState } from "$store/fc/state";'],
  ['src/features/users/domain/fc/reducer.test.ts', 'import type { RootAction } from "$store/fc/action";'],
  ['src/app/composition/setup.ts', 'import "$store/bootstrap"; import "$store/provider"; import "$store/factory";'],
  ['src/app/composition/App.svelte', '<script lang="ts">import { bootstrapStore } from "$store/bootstrap"; bootstrapStore();</script>'],
  ['src/store/bootstrap.ts', 'import "./factory"; import "./provider";'],
]) {
  test(`allows ${file}: ${source}`, async () => {
    await assertAccess(file, source, true);
  });
}

for (const [file, source] of [
  ['src/features/users/User.view.ts', 'import "$store/bootstrap";'],
  ['src/features/users/User.view.ts', 'import "../../store/factory";'],
  ['src/features/users/User.view.ts', 'import "$store/provider";'],
  ['src/features/users/User.view.ts', 'import "$store/context";'],
  ['src/features/users/check.mdw.ts', 'import { useStore } from "$store";'],
  ['src/features/users/check.mdw.ts', 'import { type RootStore } from "$store";'],
  ['src/features/users/check.mdw.ts', 'import { type RootStore, useStore } from "$store";'],
  ['src/features/users/check.mdw.ts', 'import type { RootStore } from "$store/context";'],
  ['src/features/users/domain/fc/reducer.ts', 'import { rootState } from "$store/fc/state";'],
  ['src/features/users/domain/fc/other.test.ts', 'import { rootState } from "$store/fc/state";'],
  ['src/features/users/domain/fc/reducer.test.ts', 'import "$store/provider";'],
  ['src/features/users/domain/fc/reducer.test.ts', 'import "$store/factory";'],
  ['src/app/composition/setup.ts', 'import "$store/context";'],
  ['src/shared/helper.ts', 'import "$store";'],
]) {
  test(`rejects ${file}: ${source}`, async () => {
    await assertAccess(file, source, false);
  });
}

for (const role of ['middleware', 'publicApi', 'reducers', 'fcTypes', 'reducerTests', 'stateFactory', 'compositionRoots', 'bootstrap']) {
  test(`omitted ${role} grants no access`, async () => {
    const cases = {
      middleware: ['src/features/users/check.mdw.ts', 'import type { RootStore } from "$store";'],
      publicApi: ['src/features/users/User.view.ts', 'import "$store";'],
      reducers: ['src/features/users/domain/fc/reducer.ts', 'import type { RootState } from "$store/fc/state";'],
      fcTypes: ['src/features/users/domain/fc/reducer.ts', 'import type { RootState } from "$store/fc/state";'],
      reducerTests: ['src/features/users/domain/fc/reducer.test.ts', 'import { rootState } from "$store/fc/state";'],
      stateFactory: ['src/features/users/domain/fc/reducer.test.ts', 'import { rootState } from "$store/fc/state";'],
      compositionRoots: ['src/app/composition/setup.ts', 'import "$store/bootstrap";'],
      bootstrap: ['src/app/composition/setup.ts', 'import "$store/bootstrap";'],
    };
    await assertAccess(...cases[role], false, instance({ roleOverrides: { [role]: undefined } }));
  });
}

test('Svelte re-export is the same published helper', () => {
  assert.equal(sveltePolicies, createStoreBoundaryPolicies);
});

test('overlapping component role cannot grant a reducer runtime access', async () => {
  const runner = instance({ roleOverrides: { components: { file: { path: 'src/features/**' } } } });
  await assertAccess('src/features/users/domain/fc/reducer.ts', 'import "$store";', false, runner);
});

test('unresolved import is not accepted as a boundary rejection', async () => {
  const messages = await lint('src/features/users/check.mdw.ts', 'import "$store/missing";');
  assert.ok(messages.some((message) => {
    return message.ruleId === 'boundaries/no-unknown-dependencies';
  }));
});

test('unclassified consumer is diagnosed', async () => {
  const messages = await lint('outside/helper.ts', 'import "$store";');
  assert.ok(messages.some((message) => {
    return message.ruleId === 'boundaries/no-unknown-files';
  }));
});

test('ignored consumer is not a successful lint check', async () => {
  const messages = await lint('ignored/helper.ts', 'import "$store";');
  assert.ok(messages.some((message) => {
    return message.ruleId === null;
  }));
});

test('runner exception propagates instead of looking like a policy rejection', async () => {
  await assert.rejects(() => {
    return lint('src/features/users/User.view.ts', 'import "$store";', {
      lintFiles: async () => { throw new Error('runner failed'); },
    });
  }, /runner failed/);
});

for (const [file, source, allowed] of [
  ['src/app/composition/setup.ts', 'import "../../features/users";', true],
  ['src/app/composition/setup.ts', 'import "../../features/users/private";', false],
  ['src/features/users/helper.ts', 'import "../other";', false],
  ['src/features/users/helper.ts', 'import "../../shared";', true],
  ['src/shared/helper.ts', 'import "../features/users";', false],
  ['src/store/factory.ts', 'import "../../e2e/routes";', false],
  ['src/features/users/domain/fc/reducer.test.ts', 'import { rootState } from "../../../../store/fc/state";', true],
]) {
  test(`preserves project access ${allowed}: ${file} ${source}`, async () => {
    await assertAccess(file, source, allowed);
  });
}

test('a project freeze still blocks the public store entrypoint', async () => {
  await assertAccess('src/features/users/Frozen.view.ts', 'import "$store";', false);
});

test('an earlier intentional deny is overridden by a later helper allowance', async () => {
  const config = createBoundaryConfig(root);
  const policies = config[1].rules['boundaries/dependencies'][1].policies;
  policies.unshift({
    from: { file: { path: 'src/features/users/User.view.ts' } },
    disallow: { to: { element: { types: 'store' } } },
  });
  const runner = new ESLint({ cwd: root, overrideConfigFile: true, overrideConfig: config });
  await assertAccess('src/features/users/User.view.ts', 'import "$store";', true, runner);
});

test('missing bootstrap mapping loses a previous broad allowance', async () => {
  const runner = instance({ roleOverrides: { compositionRoots: undefined } });
  await assertAccess('src/app/composition/setup.ts', 'import "$store/bootstrap";', false, runner);
});
