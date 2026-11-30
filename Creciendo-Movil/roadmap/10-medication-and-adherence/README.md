# Module 10 — Medication and Adherence

## Entry gate

- CR-06-18 is completed.
- External prerequisite: Agent Trujillo GET/POST /v1/medication-plans and POST /v1/medication-intakes plus approved formulary.
- Approved packages, copy, fixtures, child isolation, transport, and mobile UI foundations are available.

## Exit gate

Existing medication plans are transcribed and confirmed; reminders and intake synchronize safely without prescribing or guaranteeing safety. Every leaf passes clinical-negative, isolation, accessibility, privacy, and iOS/Android development-build verification.

## Dependency graph

The initial execution graph is intentionally sequential: each leaf depends on the immediately preceding leaf and blocks the next. This conservative baseline prevents route, barrel, provider, fixture, copy, dependency, and native-configuration collisions. The root may add parallel groups only through an amendment that proves disjoint paths and public interfaces.

## Approved future parallel groups

None in the initial executable graph. Fresh Luna workers execute one atomic leaf at a time until a root-approved amendment proves safe concurrency.

## Work-unit index

| ID | Outcome | Kind | Execution | Depends on |
|---|---|---|---|---|
| [CR-10-01](01-medication-contracts.md) | Define medication plan, validation, reminder, and intake contracts | transport-contract | sequential | CR-06-18 |
| [CR-10-02](02-plan-flow.md) | Implement medication-plan transcription state machine | flow | sequential | CR-10-01 |
| [CR-10-03](03-plan-list-screen.md) | Build medication plan list screen | screen | sequential | CR-10-02 |
| [CR-10-04](04-plan-detail-screen.md) | Build medication plan detail screen | screen | sequential | CR-10-03 |
| [CR-10-05](05-provenance-screen.md) | Build medication provenance screen | screen | sequential | CR-10-04 |
| [CR-10-06](06-medicine-concentration-screen.md) | Build medicine and concentration screen | screen | sequential | CR-10-05 |
| [CR-10-07](07-dose-route-screen.md) | Build declared quantity and route screen | screen | sequential | CR-10-06 |
| [CR-10-08](08-frequency-schedule-screen.md) | Build frequency and schedule screen | screen | sequential | CR-10-07 |
| [CR-10-09](09-dates-timezone-screen.md) | Build plan dates and timezone screen | screen | sequential | CR-10-08 |
| [CR-10-10](10-weight-freshness.md) | Build medication weight freshness presentation | clinical-surface | sequential | CR-10-09 |
| [CR-10-11](11-declared-dose-validation.md) | Build declared-dose validation result | clinical-surface | sequential | CR-10-10 |
| [CR-10-12](12-plan-review-screen.md) | Build medication plan review screen | screen | sequential | CR-10-11 |
| [CR-10-13](13-plan-submit.md) | Implement idempotent medication plan submission | transport-contract | sequential | CR-10-12 |
| [CR-10-14](14-notification-permission.md) | Implement medication notification permission flow | native-capability | sequential | CR-10-13 |
| [CR-10-15](15-reminder-scheduler.md) | Implement local medication reminder scheduler | native-capability | sequential | CR-10-14 |
| [CR-10-16](16-adherence-screen.md) | Build adherence schedule screen | screen | sequential | CR-10-15 |
| [CR-10-17](17-mark-taken.md) | Implement mark-taken confirmation | flow | sequential | CR-10-16 |
| [CR-10-18](18-omit-postpone.md) | Implement omitted and postponed intake actions | flow | sequential | CR-10-17 |
| [CR-10-19](19-intake-outbox.md) | Implement scoped medication intake outbox | local-storage-change | sequential | CR-10-18 |
| [CR-10-20](20-plan-edit-suspend.md) | Implement plan edit and suspension flow | flow | sequential | CR-10-19 |
| [CR-10-21](21-timezone-reconciliation.md) | Implement timezone and DST reconciliation | flow | sequential | CR-10-20 |
| [CR-10-22](22-medication-cleanup.md) | Implement reminder/outbox cleanup on scope loss | flow | sequential | CR-10-21 |
| [CR-10-23](23-medication-gate.md) | Close the medication and adherence gate | release-gate | sequential | CR-10-22 |

## Module verification

Run all feature/screen tests, shared backend fixtures, clinical negative cases, isolation/privacy suites, npm run verify, asset/license checks, and declared iOS/Android development-build scenarios.

## Handoff

Completion unblocks CR-13-27, CR-14-18. Later widgets and quality gates consume these presentations without recalculation.
