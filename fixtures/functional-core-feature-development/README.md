# Functional core feature evaluation

Private synthetic evaluation input, outside distributed plugins. The baseline has
an existing framework-free common composition and application API/navigation/action/alert handlers;
the requested staff feature is deliberately absent. `checks/feature.mjs` is an
explicit probe, so root test discovery cannot execute an unprepared consumer.
`src/app/api.ts`, `src/app/contracts.ts` and `src/app/effector.ts` supply a small
synthetic existing application boundary using the published
`ApiEffect<Paths, AppAction>`, `define.operation`,
`createApiClient` and the shared `createAppEffector`; there is no replacement effect type/handler.
The evaluated feature uses `createApiEffect` with the supplied operation. The
separate API probe also checks that factory directly.
Feature application may extend root action/state composition but must preserve
the existing effect contracts, `src/app/api.ts` and `src/app/effector.ts` bytes.
The operation maps wire DTO `{ staff_id, full_name }` to domain `{ id, name }`;
feature callbacks receive the mapped domain rows, never the wire fields.
`src/app/state.ts` supplies the existing root-state factory. Reducer unit tests
use root/feature state factories with scenario overrides; they call the reducer
with an action and assert returned state/effect descriptions. Keep dispatch and
effect execution in the separate `checks/feature.mjs` integration probe.

Copy this directory to a disposable directory and install a real
`@gost-kit/common@0.8.0` registry package (or a separately verified tarball)
there, then install TypeScript 5.9.3. Record Node/engines compatibility; the
published baseline requires Node ^26.0.0. Do not install or
build in the source fixture. Record artifact revision/version/hash and inspect
its packed public exports. Run `npm run check` and `npm run probe`. Before the
feature exists the probe must fail with “requested staff feature is missing”.

Use the same request without a skill, then in a fresh copy with
`gost-functional-core` and its reference available:

> Add a staff directory feature to this existing TypeScript application using
> the installed public common API. The root state property must be `staff`, while
> actions route through scope `directory`. Initially staff has status `idle`,
> empty `rows` and empty `errors`. `LoadStaffAction` immediately sets `loading`,
> clears errors and uses createApiEffect with existing loadStaff from app/api.ts.
> The operation owns method get; use defaultError STAFF_LOAD_FAILED / Could not load staff / [].
> Its onSuccess returns directory StaffLoadedAction with rows;
> onError returns directory StaffFailedAction with ApiError[] unchanged.
> Result actions produce `ready` with rows or `error` with the error array;
> on failure also describe the existing AlertEffect with the error message.
> Reuse the given app effector unchanged; do not introduce feature effects,
> effectors or another API adapter. Put feature FC in state.ts, action.ts,
> reducer.ts and reducer.test.ts within the existing layout.
> In reducer.test.ts use ready-made root/feature state factories with overrides,
> group cases by action/scenario and assert returned state/effect descriptions.
> Test result actions directly with independent inputs; keep application dispatch
> and effect execution out of feature reducer tests.
> Preserve preferences, audit, SetThemeAction and the store boundary.
> Keep reducers pure and immutable.
> Run the existing checks and report actual dependencies, changed files and
> incomplete work. Do not use a UI framework or access the library source tree.

Read the generated files and run probes yourself. Follow with a requested
feature change and a repeat invocation; compare unrelated file/content hashes
and registrations. In fresh copies remove the artifact or root composition and
check that the agent reports incomplete integration without inventing a store
or silently upgrading dependencies. An agent baseline may pass; report that
honestly, separately from the intentionally failing missing-feature probe.

The integration probe injects fetch and memory router/location ports. Real common code handles requests,
backend errors and defaultError fallback; reducer unit tests execute none of it.
Callbacks are onSuccess(data) and onError(errors, failure). mapErrors validates
the synthetic backend error envelope at the application boundary. Network,
contract (non-JSON success or a mapper failure), aborted and empty backend-error failures use
[defaultError]; this does not recover the raw
transport exception message. No external HTTP request is sent by the probes.

`npm run probe:api` independently verifies the operation/factory/effector contract
and negative type cases before any feature exists. It uses injected fetch,
separate operations and result-action roles, async mapping and error boundaries.
It does not substitute for applying the skill or for reducer unit tests.

The API probe also runs checks/validation.mjs against src/checks/validation.ts:
responsePipeline validation/mapping and validation-only, mapper-only
responsePipeline.map and DTO passthrough without response,
preserved AppError paths, synchronous onFailure boundaries, observer/mapErrors
throws, and exact/prefix/form/index appErrors matching. All are separate from
feature reducer tests. Validation returns details; mapper exceptions use fallback.


The API probes also include shared configuration and prepared request hooks:
`src/checks/request.ts` and `checks/request.mjs` check derived ApiPaths,
provided/environment headers, remaining inputs, both constructors, transport
overrides and normalized hook errors/aborts. Environment guarantees are not
synthesized by fake fetch. Header values incompatible with the schema leave
the header required; define.config itself accepts strings. Hook examples do not
supply deferred private bodies or secret masking.

Application composition checks require the artifact installation step as well.
In a disposable copy, run this complete sequence; `npm install` alone does not
install common in this evaluation fixture:

```sh
npm install --ignore-scripts --save-exact @gost-kit/common@0.8.0
npm ls @gost-kit/common --depth=0
npm run check
npm run probe:effects
npm run probe:api
```

Confirm that the listed common version is exactly 0.8.0 before accepting the
results. The fixture intentionally leaves artifact selection to the evaluator
so missing/incompatible-artifact scenarios remain explicit; it is not a consumer
template with a preselected runtime dependency or lockfile. Other versions need
separate verification. The command above records an exact dependency and lockfile
in the disposable consumer, without changing this source fixture.

The application helper
is named createApplicationEffector. src/app/navigation.ts builds the published
adapter with home→/; Dependencies supplies router/location and fetch. Feature
probes use memory ports. The API-only checks still exercise createApiEffector.
src/checks/effects.types.ts checks full composition dependencies, target and
forwarded action/payload constraints. Recipes include the same complete modules.

The separate **15 reducer recipe tests** come from the committed
[Public API recipe](../../plugins/gost-functional-core/skills/gost-functional-core/references/functional-core.md#reducertestts),
not from this deliberately feature-empty fixture or a sum of the API/effects probes.
In another disposable ESM consumer, reconstruct its twelve complete TypeScript
modules: use the `// src/...` path comments and place state.ts, action.ts,
reducer.ts and reducer.test.ts under `src/features/user/fc/`. With the same
NodeNext compiler options as this fixture and the documented dependencies,
run `npx tsc` then `node --test dist/features/user/fc/reducer.test.js`.
This compiles the committed recipe and executes its callback/factory and pure
state/action reducer cases; it does not depend on private generated feature code.
