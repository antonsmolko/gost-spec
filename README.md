# Gold Standard Specifications (GOST Spec)

Five independently versioned npm packages of engineering documents for people
and AI: core, frontend, TypeScript, Svelte and Svelte SPA. Consumers select whole
packages, read their READMEs and linked standards, and manually reference them in
consumer-owned `AGENTS.md` files. No particular AI tool is required.

Reusable runtime libraries are developed separately in
[Gold Standard Kit (GOST Kit)](https://github.com/antonsmolko/gost-kit).

No npm release has been published. Installation examples for registry packages
will become usable after the first explicitly approved release; current
validation uses local tarballs.

## Source skills

[Connect a Svelte SPA state foundation](plugins/gost-svelte-shell/skills/gost-svelte-shell/SKILL.md)
guides an agent through adding gost-kit fc/shell to an existing Svelte 5 SPA.
It preserves existing business logic and verifies the connection with synthetic
probes. Its Public API recipe records the tested npm artifacts, environment and limits.
The [capability specification](openspec/specs/svelte-spa-state-foundation/spec.md)
records its current requirements and scenarios.

[Develop functional-core features](plugins/gost-functional-core/skills/gost-functional-core/SKILL.md)
guides requested business state, actions, reducers and effect/result flow through
the public common API in an existing composition, independently of a UI framework.
Features reuse application effects and receivers; their handlers remain at app level.
Its [Public API recipe](plugins/gost-functional-core/skills/gost-functional-core/references/functional-core.md)
records verified artifacts and API constraints; missing inputs remain explicit.

[Prepare view data](plugins/gost-view-presenter/skills/gost-view-presenter/SKILL.md)
guides extracting calculations into pure functions, testing their results and
using ready values in components. Its [complete example](plugins/gost-view-presenter/skills/gost-view-presenter/references/view-presenter.md)
shows the original component, presenter, unit tests and reactive Svelte 5 binding.

[Develop modular features](plugins/gost-feature/skills/gost-feature/SKILL.md)
guides common code and independent scenarios, mapped API operations, functional
core, presenters and pages. Its [recipe](plugins/gost-feature/skills/gost-feature/references/modular-feature.md)
links every rule to a complete synthetic users/list/create example.

[Write and review diagnostic logs](plugins/gost-logging/skills/gost-logging/SKILL.md)
covers safe field selection and console verification. This unreleased candidate
has [synthetic checks](fixtures/logging-development/README.md) for common 0.9.0
and 0.8.0.

The [five-plugin candidate](docs/plugin-releases.md#five-plugin-candidate)
is under review. Its versions do not indicate publication.

The current released snapshot includes feature 0.3.0, FC 0.4.0, shell 0.5.0
and presenter 0.1.2, with checked common 0.5.0 / svelte 0.3.1 recipes.
Current FC, feature and shell source recipes target common 0.8.0 / svelte 0.3.4;
these changes are unreleased and do not alter the existing tags.
See the [release guide](docs/plugin-releases.md) for installation and updates.

Skill sources are separate from the five document workspaces. The
[shell](plugins/gost-svelte-shell/README.md),
[functional-core](plugins/gost-functional-core/README.md),
[view-presenter](plugins/gost-view-presenter/README.md),
[feature](plugins/gost-feature/README.md) and
[logging](plugins/gost-logging/README.md) plugins have independent
versions and share native Codex and Claude Code marketplace catalogs.
Each can be installed independently from the selected snapshot. Reading or installing document
packages does not apply the skill or install runtime libraries.

## Documentation

- [Plugin release and installation](docs/plugin-releases.md)
- [Manual publication](docs/publication.md)
- [Contributing](CONTRIBUTING.md)
- [Security reporting](SECURITY.md)
- [Install and use the documents](docs/usage.md)
- [Product design](docs/superpowers/specs/2026-10-11-engineering-standards-design.md)
- [Implementation roadmap](docs/superpowers/plans/2026-10-11-engineering-standards-independent-packages.md)
- [Package contract](openspec/changes/simplify-project-scope/specs/standards-packages/spec.md)
- [Manual adoption contract](openspec/changes/simplify-project-scope/specs/manual-consumer-adoption/spec.md)

Each package's README will describe applicability, index its standards and explain
known compatibility restrictions in prose. Package installation will not generate
instructions or rewrite existing consumer configuration. CLI, catalog resolution
and lint/format configuration products are outside the initial product scope.

## Current implementation

The repository contains five document workspaces, source skills in `plugins/`,
synthetic evaluation inputs in `fixtures/`, read-only consistency checks and
isolated packed-artifact tests. Skill and fixture sources are separate from the
five npm document workspaces. Native plugin marketplace catalogs are separate
from the former standards catalog/loader, which has been removed. Existing standards remain drafts;
passing infrastructure tests does not approve content or authorize a release.

Use Node 26. The development version in `.node-version` is `26.11.1`; verification
also covers the supported minimum `26.0.0`. Run `npm ci --ignore-scripts` with registry
access to prepare dependencies/cache, then `npm run check`. The current check runs
typecheck, exact workspace lock/version checks, then the full maintainer suite, including
installed document indexes, local links and manual adoption examples. Consumer
tests install tarballs offline; an empty cache gives preparation guidance.
TypeScript scripts/helpers are checked without generating JS. Root test discovery
explicitly includes tests/ and the existing pure view-presenter unit cases;
modular-feature reducer/presenter tests run through that fixture's commands in
an external consumer with its pinned npm dependencies. [Fixture instructions](fixtures/modular-feature/README.md)
cover separate unit/API/import/reference/browser checks.

With nvm: `nvm install "$(cat .node-version)"` and `nvm use "$(cat .node-version)"`.
nvm does not read `.node-version` automatically.

[Changesets](.changeset/README.md) manages independent package versions and
changelogs. Version preparation is verified on disposable projects; real package
versions remain 0.1.0. Verification CI runs on PRs into `main` and pushes to `main` on both Node versions.
The [manual publication runbook](docs/publication.md) covers artifact preparation
and separate approval of a real release.
The technical platform is verified with synthetic documents before actual
standards are filled and approved. Plans/discussions use Russian; published
standards and READMEs use English. Bilingual editions are possible future work.
