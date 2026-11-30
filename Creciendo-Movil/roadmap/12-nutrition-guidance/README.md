# Module 12 — Nutrition Guidance

## Entry gate

- CR-06-18 is completed.
- External prerequisite: Agent Trujillo nutrition guidance/presenter contract and approved country content.
- Approved packages, copy, fixtures, child isolation, transport, and mobile UI foundations are available.

## Exit gate

Backend-approved age, prematurity, allergy, country, preference, texture, and choking-safety guidance renders with conservative abstention. Every leaf passes clinical-negative, isolation, accessibility, privacy, and iOS/Android development-build verification.

## Dependency graph

The initial execution graph is intentionally sequential: each leaf depends on the immediately preceding leaf and blocks the next. This conservative baseline prevents route, barrel, provider, fixture, copy, dependency, and native-configuration collisions. The root may add parallel groups only through an amendment that proves disjoint paths and public interfaces.

## Approved future parallel groups

None in the initial executable graph. Fresh Luna workers execute one atomic leaf at a time until a root-approved amendment proves safe concurrency.

## Work-unit index

| ID | Outcome | Kind | Execution | Depends on |
|---|---|---|---|---|
| [CR-12-01](01-nutrition-contracts.md) | Define nutrition context and guidance contracts | transport-contract | sequential | CR-06-18 |
| [CR-12-02](02-nutrition-context.md) | Implement nutrition context adapter | task | sequential | CR-12-01 |
| [CR-12-03](03-nutrition-home-screen.md) | Build nutrition guidance home screen | screen | sequential | CR-12-02 |
| [CR-12-04](04-age-stage-screen.md) | Build age-stage guidance screen | screen | sequential | CR-12-03 |
| [CR-12-05](05-traditional-feeding-screen.md) | Build traditional complementary feeding screen | screen | sequential | CR-12-04 |
| [CR-12-06](06-blw-screen.md) | Build BLW guidance screen | screen | sequential | CR-12-05 |
| [CR-12-07](07-recipe-list-screen.md) | Build recipe list screen | screen | sequential | CR-12-06 |
| [CR-12-08](08-recipe-detail-screen.md) | Build recipe detail screen | screen | sequential | CR-12-07 |
| [CR-12-09](09-menu-screen.md) | Build educational menu ideas screen | screen | sequential | CR-12-08 |
| [CR-12-10](10-nutrition-filters.md) | Implement allergy and preference filtering | flow | sequential | CR-12-09 |
| [CR-12-11](11-texture-safety.md) | Build texture and choking-safety presentation | clinical-surface | sequential | CR-12-10 |
| [CR-12-12](12-restricted-foods.md) | Build restricted-foods presentation | clinical-surface | sequential | CR-12-11 |
| [CR-12-13](13-feeding-difficulty-abstention.md) | Implement feeding-difficulty and risk abstention | clinical-surface | sequential | CR-12-12 |
| [CR-12-14](14-nutrition-sources.md) | Build nutrition sources and validity screen | screen | sequential | CR-12-13 |
| [CR-12-15](15-nutrition-sharing.md) | Implement voluntary nutrition guidance sharing | native-capability | sequential | CR-12-14 |
| [CR-12-16](16-nutrition-gate.md) | Close the nutrition guidance gate | release-gate | sequential | CR-12-15 |

## Module verification

Run all feature/screen tests, shared backend fixtures, clinical negative cases, isolation/privacy suites, npm run verify, asset/license checks, and declared iOS/Android development-build scenarios.

## Handoff

Completion unblocks CR-13-29, CR-14-18. Later widgets and quality gates consume these presentations without recalculation.
