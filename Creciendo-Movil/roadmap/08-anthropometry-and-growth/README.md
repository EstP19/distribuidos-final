# Module 08 — Anthropometry and Growth

## Entry gate

- CR-06-18 is completed.
- External prerequisite: the versioned Agent Trujillo anthropometry contract and routes. An approved growth package is required before evaluation/presentation leaves CR-08-12 onward; capture and history must preserve an explicit unavailable-rule state until then.
- Approved packages, copy, fixtures, child isolation, transport, and mobile UI foundations are available.

## Exit gate

Measurements and backend growth evaluations are entered, confirmed, graphed, sourced, accessible, and never presented as diagnoses. Every leaf passes clinical-negative, isolation, accessibility, privacy, and iOS/Android development-build verification.

## Dependency graph

The initial execution graph is intentionally sequential: each leaf depends on the immediately preceding leaf and blocks the next. This conservative baseline prevents route, barrel, provider, fixture, copy, dependency, and native-configuration collisions. The root may add parallel groups only through an amendment that proves disjoint paths and public interfaces.

## Approved future parallel groups

None in the initial executable graph. Fresh Luna workers execute one atomic leaf at a time until a root-approved amendment proves safe concurrency.

## Work-unit index

| ID | Outcome | Kind | Execution | Depends on |
|---|---|---|---|---|
| [CR-08-01](01-growth-contracts.md) | Define anthropometry and growth presentation contracts | transport-contract | sequential | CR-06-18 |
| [CR-08-02](02-measurement-flow.md) | Implement the measurement-entry state machine | flow | sequential | CR-08-01 |
| [CR-08-03](03-measurement-type-screen.md) | Build the measurement-type screen | screen | sequential | CR-08-02 |
| [CR-08-04](04-weight-screen.md) | Build the weight-entry screen | screen | sequential | CR-08-03 |
| [CR-08-05](05-length-height-screen.md) | Build the length or height entry screen | screen | sequential | CR-08-04 |
| [CR-08-06](06-head-circumference-screen.md) | Build the head-circumference entry screen | screen | sequential | CR-08-05 |
| [CR-08-07](07-measurement-context-screen.md) | Build the measurement date, method, and source screen | screen | sequential | CR-08-06 |
| [CR-08-08](08-measurement-review-screen.md) | Build the measurement review screen | screen | sequential | CR-08-07 |
| [CR-08-09](09-measurement-submit.md) | Implement idempotent measurement submission | transport-contract | sequential | CR-08-08 |
| [CR-08-10](10-measurement-history-screen.md) | Build the measurement history screen | screen | sequential | CR-08-09 |
| [CR-08-11](11-measurement-detail-screen.md) | Build the measurement detail screen | screen | sequential | CR-08-10 |
| [CR-08-12](12-growth-evaluation-client.md) | Implement growth evaluation retrieval | transport-contract | sequential | CR-08-11 |
| [CR-08-13](13-corrected-age-presentation.md) | Build chronological and corrected age presentation | clinical-surface | sequential | CR-08-12 |
| [CR-08-14](14-percentile-zscore-summary.md) | Build percentile and Z-score summary presentation | clinical-surface | sequential | CR-08-13 |
| [CR-08-15](15-growth-chart.md) | Build the accessible growth chart | component | sequential | CR-08-14 |
| [CR-08-16](16-growth-chart-screen.md) | Build the growth chart screen | screen | sequential | CR-08-15 |
| [CR-08-17](17-measurement-statuses.md) | Implement invalid, pending, and accepted measurement presentation | clinical-surface | sequential | CR-08-16 |
| [CR-08-18](18-extreme-change-confirmation.md) | Implement improbable-value confirmation UX | flow | sequential | CR-08-17 |
| [CR-08-19](19-growth-export.md) | Implement voluntary growth summary export | native-capability | sequential | CR-08-18 |
| [CR-08-20](20-growth-gate.md) | Close the anthropometry and growth gate | release-gate | sequential | CR-08-19 |
| [CR-08-21](21-child-context-renewal.md) | Renew expiring child context for growth requests | transport-contract | sequential | CR-08-09 |

## Module verification

Run all feature/screen tests, shared backend fixtures, clinical negative cases, isolation/privacy suites, npm run verify, asset/license checks, and declared iOS/Android development-build scenarios.

## Handoff

Completion unblocks CR-13-25, CR-14-18. Later widgets and quality gates consume these presentations without recalculation.
