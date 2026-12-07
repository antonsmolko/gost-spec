# Optional store import boundaries

Use this recipe only when the project requests store import checks and already
has, or explicitly agrees to configure, compatible ESLint. It is not a prerequisite
for connecting shell or developing a feature. With no compatible toolchain or no
authorization for lint changes, preserve the working application and report that
these optional checks were not run; do not install or upgrade packages silently.

## Inspect before changing configuration

The checked artifacts are @gost-kit/eslint-config 0.6.0 and its Svelte re-export
from @gost-kit/eslint-config-svelte 0.6.0, with eslint-plugin-boundaries 7.0.0.
Inspect actual package metadata/public exports and the existing config first.
The checked peers require ESLint ^10.14.0, TypeScript ^5.9.3, Node ^26.0.0;
the Svelte config also requires Svelte ^5.57.2. Existing FC/shell runtime
compatibility remains common 0.8.0 / svelte 0.3.4 in this recipe.

Inventory **all** existing store allow and deny policies, consumers, aliases,
include/ignore patterns and composition roots. Classify the complete store,
including private files. Missing role or entrypoint must not gain implicit access.
Unknown/unresolved/ignored files are a failed verification, not evidence that an
intended boundary was enforced. A missing resolver/config/artifact leaves this
optional verification incomplete; do not change unrelated application architecture.

The synthetic paths below are one adaptable example, not a required FSD layout.
Use existing project paths and preserve its non-store matrix. Do not copy this
example over the consumer's whole ESLint config.

## Role contract

| Consumer | Allowed store entrypoints | Forbidden access |
| --- | --- | --- |
| Business component | Public context API, useStore | Bootstrap, provider, factory, private modules |
| Middleware | Public RootStore through import type | Runtime, inline-type or mixed store imports |
| Reducer | Root FC type entrypoints through import type | Runtime state factory, bootstrap/provider |
| Reducer test | Root FC types and declared state factory | Bootstrap/provider/factory and private files |
| Composition root | Explicitly mapped public/types/state/bootstrap entrypoints | Unmapped private modules |
| Store implementation | Its own internal modules | No automatic source-to-e2e permission |

Middleware receives the existing root store through its context argument. It does
not call Svelte context outside component initialization and does not declare a
feature-specific store facade. Components keep the store object to read reactive
state. Root contracts stay in the store module; shared/UI-kit receives props and
callbacks rather than importing application store. Arbitrary tests gain no factory
access just because they are tests.

For boundaries 7.0.0 write import type { RootStore } from '$store'.
The inline form import { type RootStore } is classified as a value import;
mixed type/value imports are rejected for middleware too. The policy checks
modules and import kinds, not individual exported names, function calls or store
instance identity. Keep public index.ts limited to useStore and intended types;
lint cannot repair an over-broad barrel.

## Application-owned configuration

The application explicitly registers boundaries once. The helper is imported
from the Svelte config; the base @gost-kit/eslint-config export is equivalent.
For an explicitly requested setup, install exact evaluated dependencies using
the project's package manager; inspect peer compatibility before this step:

```sh
npm install --save-dev --save-exact @gost-kit/eslint-config-svelte@0.6.0 eslint-plugin-boundaries@7.0.0 eslint@10.14.0 typescript@5.9.3 typescript-eslint@8.72.1 svelte-eslint-parser@1.10.1 eslint-import-resolver-typescript@4.4.5
npm ls @gost-kit/eslint-config @gost-kit/eslint-config-svelte eslint-plugin-boundaries
```

This setup preserves the project's other config entries and rules. If the project
already registers the plugin, resolver or parsers, reuse that registration. Full
frontend/fsd profiles also exist; their migration is a separate choice, not a
hidden requirement of this helper recipe.

The following complete boundary config is the external consumer's evaluated
file. createBoundaryConfig exists to evaluate omitted-role variants; a real
project can retain its existing config factory. No helper policy is reimplemented.

```js
// eslint.config.mjs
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
```

### tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "skipLibCheck": true,
    "noEmit": true,
    "baseUrl": ".",
    "paths": { "$store": ["src/store/index.ts"], "$store/*": ["src/store/*"] }
  },
  "include": ["src/**/*.ts"]
}
```

The JSON block is tsconfig.json: preserve the consumer's existing compiler
options and adapt aliases; do not replace a real Svelte application's tsconfig.
The example factory/state/bootstrap files belong to one store module. A bootstrap
invokes the existing store factory/provider once in the application root, not in
features or middleware. The external fixture uses published shell createStore
and Svelte createContext, not a home-made runtime store.

## Precedence and repeat

Boundaries 7.0.0 uses last-match precedence. Compose **one** dependencies rule
with existing project policies, then helper policies, then necessary narrower
project denies. A later flat-config entry for the same rule replaces its options;
it does not merge policy arrays. The helper's initial store deny overrides every
earlier incoming store allowance; represent required bootstrap/type/test accesses
in the role mapping before removing old allowances or disables. Its role grants
can also override earlier intentional store denies: retain those narrow denies
after the helper, as the synthetic Frozen.view.ts case demonstrates. Never append
an unrestricted store allow or add per-file disables to force GREEN.

For repeat application, inspect and reuse the existing helper/mapping; do not
append another plugin registration, dependencies rule, provider or root store.
If configuration is already correct, verification should leave it unchanged.

## Verify observable imports

Use a disposable copy of the repository fixture fixtures/store-boundaries, npm
artifacts and its lockfile. Fixtures are evaluation sources, not installed plugin
files. Copy this reference into that disposable consumer as store-boundaries.md:

```sh
npm ci --ignore-scripts
npm run check
npm test
```

The checks run real ESLint on classified files and require exact boundary
errors for negative cases. They cover aliases and relative imports, every role,
inline-type/mixed imports, overlapping selectors, missing role/target, old
allowances, stricter denies, layer/public-entry restrictions and source-to-e2e.
Ignored/unknown/unresolved files and runner exceptions cannot pass as a boundary
rejection. A separate parity check compares this full config/tsconfig with the
consumer. No snapshots of returned policy arrays substitute for these checks.
These checks certify lint behavior only; existing shell/context lifecycle checks
remain responsible for runtime store identity and reactivity.

Infrastructure follows the maintained public
[GOST helper example and policy contract](https://github.com/antonsmolko/gost-kit/blob/2b1023d7ca0294afee60a180376d2cf27da954a3/packages/eslint-config/README.md#store-import-boundaries-opt-in),
[upstream consumer tests](https://github.com/antonsmolko/gost-kit/blob/2b1023d7ca0294afee60a180376d2cf27da954a3/packages/eslint-config/src/create-store-boundary-policies.test.ts)
and [Boundaries versioned documentation](https://github.com/javierbrea/eslint-plugin-boundaries/blob/master/packages/website/versioned_docs/version-7.0.0/rules/dependencies.md).
