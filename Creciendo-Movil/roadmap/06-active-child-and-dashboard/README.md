# Module 06 — Active Child and Dashboard

The active child is explicit and repeated sibling switching cannot mix requests, cache, streams, forms, Realtime, or visible data.

## Entry gate

- CR-05-23 is completed with commit evidence.
- Required earlier module interfaces and native-development build harness pass.
- External prerequisite: Agent Trujillo `AT-11-20` read-only directory and dashboard contracts: `GET /creciendo/v1/children`, `POST /creciendo/v1/child-context`, and `GET /creciendo/v1/dashboard`.

## Continuation amendment (2026-08-29)

- The user-authorized acceptance scope for this local continuation is Android development-build evidence on the available emulator; iOS evidence is deferred because no iOS device is available. This does not constitute store-release evidence.
- `CR-06-16` additionally depends on Agent Trujillo `AT-12-17`, the versioned private Realtime reconciliation contract. Until that backend leaf is contract-stable, the mobile invalidation adapter remains an injected boundary and the module gate stays open.

## Exit gate

The active child is explicit and repeated sibling switching cannot mix requests, cache, streams, forms, Realtime, or visible data. Every indexed leaf is completed with fresh unit, integration, isolation, accessibility, privacy, and both-platform evidence.

## Dependency graph

The initial execution graph is intentionally sequential: each leaf depends on the immediately preceding leaf and blocks the next. This conservative baseline prevents route, barrel, provider, fixture, copy, dependency, and native-configuration collisions. The root may add parallel groups only through an amendment that proves disjoint paths and public interfaces.

## Approved future parallel groups

None in the initial executable graph. Fresh Luna workers execute one atomic leaf at a time until a root-approved amendment proves safe concurrency.

## Work-unit index

| ID | Outcome | Kind | Execution | Depends on |
|---|---|---|---|---|
| [CR-06-01](01-active-child-state.md) | Implement active-child state and immutable scope | flow | sequential | CR-05-23 |
| [CR-06-02](02-child-context-client.md) | Implement signed child-context acquisition | transport-contract | sequential | CR-06-01 |
| [CR-06-03](03-active-child-header.md) | Build the persistent active-child header | component | sequential | CR-06-02 |
| [CR-06-04](04-child-selector-screen.md) | Build the child selector sheet | screen | sequential | CR-06-03 |
| [CR-06-05](05-no-child-screen.md) | Build the no-child empty state | screen | sequential | CR-06-04 |
| [CR-06-06](06-dashboard-client.md) | Implement the dashboard projection client | transport-contract | sequential | CR-06-05 |
| [CR-06-07](07-dashboard-screen.md) | Build the dashboard screen shell | screen | sequential | CR-06-06 |
| [CR-06-08](08-child-summary-card.md) | Build the child summary card | component | sequential | CR-06-07 |
| [CR-06-09](09-next-actions-section.md) | Build the next-actions dashboard section | component | sequential | CR-06-08 |
| [CR-06-10](10-growth-preview-section.md) | Build the growth preview section | component | sequential | CR-06-09 |
| [CR-06-11](11-immunization-preview-section.md) | Build the immunization preview section | component | sequential | CR-06-10 |
| [CR-06-12](12-medication-preview-section.md) | Build the medication preview section | component | sequential | CR-06-11 |
| [CR-06-13](13-development-preview-section.md) | Build the development preview section | component | sequential | CR-06-12 |
| [CR-06-14](14-nutrition-preview-section.md) | Build the nutrition preview section | component | sequential | CR-06-13 |
| [CR-06-15](15-scope-switch-transaction.md) | Implement atomic child switching | flow | sequential | CR-06-14 |
| [CR-06-16](16-dashboard-invalidations.md) | Implement dashboard Realtime invalidation | transport-contract | sequential | CR-06-15 |
| [CR-06-17](17-account-settings-screen.md) | Build the guardian and care-space settings hub | screen | sequential | CR-06-16 |
| [CR-06-18](18-active-child-gate.md) | Close the active-child and dashboard gate | release-gate | sequential | CR-06-17 |

## Module verification

Run focused tests, all src/modules/dashboard and src/screens/dashboard tests, npm run verify, privacy/secret scans, external fixture compatibility, and declared iOS/Android development-build scenarios.

## Handoff

Completion unblocks CR-07-01, CR-08-01, CR-09-01, CR-10-01, CR-11-01, CR-12-01, CR-13-01. Stable interfaces remain behind src/modules/dashboard; later screens cannot bypass them.
