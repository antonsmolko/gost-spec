import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import boundaries from 'eslint-plugin-boundaries';
import ts from 'typescript-eslint';
import svelteParser from 'svelte-eslint-parser';
import { createStoreBoundaryPolicies } from '@gost-kit/eslint-config-svelte';

export const storeFile = (fileInternalPath) => {
  return { element: { types: 'store', fileInternalPath } };
};

export const storeRoles = {
  store: { element: { types: 'store' } },
  publicApi: storeFile('index.ts'),
  stateFactory: storeFile('fc/state.ts'),
  fcTypes: storeFile('fc/{action,effect,state}.ts'),
  bootstrap: storeFile('{bootstrap,provider,factory}.ts'),
  components: { file: { path: 'src/{app,features}/**/*.{svelte,view.ts}' } },
  middleware: { file: { path: 'src/features/**/*.mdw.ts' } },
  reducers: { file: { path: 'src/features/**/domain/fc/reducer{,.test}.ts' } },
  reducerTests: { file: { path: 'src/features/**/domain/fc/reducer.test.ts' } },
  compositionRoots: { file: { path: 'src/app/composition/**' } },
};

// Existing project freeze; it must remain stronger than a helper role grant.
export const strictStorePolicies = [{
  from: { file: { path: 'src/features/users/Frozen.view.ts' } },
  disallow: { to: { element: { types: 'store' } } },
}];

export const projectPolicies = [
  // Existing broad store permission: adoption must narrow it.
  {
    from: { element: { types: { anyOf: ['feature', 'app'] } } },
    allow: { to: { element: { types: 'store' } } },
  },
  {
    from: { element: { types: 'app' } },
    allow: { to: { element: { types: 'feature', fileInternalPath: 'index.ts' } } },
  },
  {
    from: { element: { types: 'feature' } },
    allow: { to: { element: { types: 'shared', fileInternalPath: 'index.ts' } } },
  },
  ...strictStorePolicies,
];

export const createBoundaryConfig = (root, { roleOverrides = {} } = {}) => {
  const roles = { ...storeRoles, ...roleOverrides };
  const storePolicies = createStoreBoundaryPolicies(roles);

  return [
    { ignores: ['**/ignored/**'] },
    {
      files: ['**/*.{ts,svelte}'],
      languageOptions: { parser: ts.parser },
      plugins: { boundaries },
      settings: {
        'boundaries/root-path': root,
        'import/resolver': { typescript: { project: join(root, 'tsconfig.json') } },
        'boundaries/elements': [
          { type: 'store', pattern: 'src/store', partialMatch: false },
          { type: 'feature', pattern: 'src/features/*', partialMatch: false },
          { type: 'app', pattern: 'src/app', partialMatch: false },
          { type: 'shared', pattern: 'src/shared', partialMatch: false },
          { type: 'test-stand', pattern: 'e2e', partialMatch: false },
        ],
      },
      rules: {
        'boundaries/no-unknown-dependencies': 'error',
        'boundaries/no-unknown-files': 'error',
        'boundaries/dependencies': ['error', {
          default: 'disallow',
          policies: [...projectPolicies, ...storePolicies, ...strictStorePolicies],
        }],
      },
    },
    {
      files: ['**/*.svelte'],
      languageOptions: { parser: svelteParser, parserOptions: { parser: ts.parser } },
    },
  ];
};

export default createBoundaryConfig(dirname(fileURLToPath(import.meta.url)));
