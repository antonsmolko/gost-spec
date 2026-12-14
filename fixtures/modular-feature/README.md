# Modular feature example

Synthetic Svelte 5 application with users/list and users/create, outside published
packages and plugins. Copy this directory to a disposable directory before
installing dependencies or running checks; do not use a gost-kit workspace source.
All user data and the injected demo transport are synthetic.

Use Node 26.11.1 (packages require ^26.0.0), common 0.8.0, shell 0.3.4 and
Svelte 5.57.2, pinned by this fixture's lockfile. Inspect actual installed metadata,
public exports and registry integrity when evaluating another artifact.

Copy the installed gost-feature references/users-example.md into the disposable
consumer as users-example.md (or set GOST_FEATURE_EXAMPLE to that verified file).
The reference parity test deliberately fails when this input is absent.

```sh
npm ci --ignore-scripts
npm run check
npm run test:unit
npm run test:integration
npm run build
npm run test:browser
```

Install Chromium with `npx playwright install chromium` if absent. Playwright
starts its own Vite server on 127.0.0.1:4195 with reuseExistingServer:false and
strictPort. An occupied server is a failure, not acceptable browser evidence.
Do not reuse another evaluation's server. npm run dev starts the synthetic demo.

The complete feature source is in src/features/users. Data operations use one
shared generated-schema equivalent and a genuinely shared mapper. Each scenario
has its own state/actions/reducer and colocated tests built with state factories.
Store/context and common API/navigation handlers live outside the scenarios.
Navigation uses the published createNavigationAdapter with an application-owned
synthetic page-switcher bridge; it does not implement a production URL router.
Creation success returns NavigateEffect; the app opens the list and invokes its
public initialization action. List entry resets its query; a refresh LoadAction
preserves it. Entering create resets its draft. No persistence is implemented.

Pure reducer and presenter unit tests run separately from app API/dispatch tests.
Integration uses the real published API client/effector and injected fetch;
checks/imports.test.ts audits concrete source edges plus negative boundary/cycle cases.
checks/contracts.types.ts is compiled with negative operation/mapped-result/action types.
Integration tests use `checks/**/*.test.ts`; browser cases use `*.pw.ts`, and
compile-only negative cases use `*.types.ts`. The parity gate rejects unclassified
TypeScript checks and requires complete listing blocks for src/, checks/ and
root TS/JSON/HTML configuration files (the supplied lockfile is excluded).
Browser tests check reactive display, intents, validation, creation/new loading,
HTTP error and missing provider. Expected missing-provider diagnostics belong only
to that negative case. These tests do not certify real router/reset timing,
flicker prevention, stale-response protection or cancellation.

Infrastructure follows the maintained
[Vite Svelte TypeScript template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-svelte-ts)
and [Svelte Playwright guidance](https://svelte.dev/docs/svelte/testing#End-to-end-tests-with-Playwright).
No new installer, test runner or router is introduced.

The copied `users-example.md` (or the file selected by `GOST_FEATURE_EXAMPLE`)
is the parity input in this disposable consumer. No repository-relative path
is required. Fixtures are not part of the installed plugin.

On common 0.8.0 the shared data validator checks unknown response shapes before
mapping. Integration checks preserve error paths and distinguish client onFailure
from later pipeline errors. The create presenter exposes exact name/form messages
and an all-error summary; wire full_name paths are never silently renamed.


`checks/request.types.ts` and `checks/request.test.ts` are application-owned
request configuration examples: derived schema, provided/environment headers,
remaining required inputs, both constructors and prepared-request hooks. They
use fake transport; browser Origin guarantees and private auth bodies are outside
these probes. The full source listing includes both files.

checks/navigation.test.ts covers router/document modes, exact allowlist policy,
relative targets, configuration snapshots, per-instance binding, awaited public
entry, custom handlers and the shared error boundary. navigation.types.ts rejects
old to fields, unknown named routes and invalid forwarded payloads. reporter.test.ts
checks every console argument for a fixed operation and store stage only.
The navigation check verifies original error identity inside onError.
