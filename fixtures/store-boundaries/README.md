# Optional store boundaries consumer

Synthetic lint consumer, not a production app or a second store architecture.
It uses the published GOST helper instead of implementing store policies locally.
The small store is one real shell/context composition used as classified import
targets; tests do not claim to verify its runtime lifecycle or browser reactivity.

Copy this directory into a disposable directory **without node_modules**. Use
Node 26 and the committed lockfile; do not link a gost-kit workspace. Copy the
installed shell or feature `references/store-boundaries.md` beside package.json
as `store-boundaries.md`, or select it with GOST_STORE_BOUNDARIES_REFERENCE.
Missing reference is an explicit parity failure, not silently skipped evidence.

```sh
npm ci --ignore-scripts
npm run check
npm test
```

Run once for each plugin's reference. The evaluated versions are common 0.8.0 /
svelte 0.3.4, Svelte 5.57.2, config/config-svelte 0.6.0 and boundaries 7.0.0.
ESLint, TypeScript, parsers and resolver are also pinned in package/lock.

The 49 behavior cases invoke real ESLint against physical classified files,
checking positives and exact boundary diagnostics for negatives. They cover
component public access, middleware type-only access, reducer FC types, reducer
test state factory and composition bootstrap/provider. They also cover missing
roles/targets, overlapping selectors, alias/relative imports, inline-type/mixed
syntax, deliberate project freezes, existing non-store rules and source → e2e.
Three additional checks verify full reference/config parity and npm identity.
No-unknown-files, no-unknown-dependencies and strict assertions distinguish
ignored/unresolved/unclassified inputs from policy enforcement. Runner exceptions
propagate. A wrong expectation cannot turn any lint error into success.

The harness copies src/e2e/tsconfig into an isolated realpath-normalized directory,
then writes each candidate import there. It never mutates the fixture source or
the consumer's actual application. Omitted-role variants change only that test's
config, not global config or plugin registration. Repeating npm test should leave
all source/config/lock hashes unchanged.

Infrastructure is based on the maintained public
[GOST helper example](https://github.com/antonsmolko/gost-kit/blob/2b1023d7ca0294afee60a180376d2cf27da954a3/packages/eslint-config/README.md#store-import-boundaries-opt-in)
and [upstream consumer tests](https://github.com/antonsmolko/gost-kit/blob/2b1023d7ca0294afee60a180376d2cf27da954a3/packages/eslint-config/src/create-store-boundary-policies.test.ts).
The reference/fixture is optional; it does not add lint dependencies or network
installation to the repository's root check and does not migrate consumers to FSD.
