# Module 05 — Onboarding, Care Spaces, and Children

A guardian can create or join care context and add a child through resumable, consented, unambiguous screens without mixing identities.

## Entry gate

- CR-04-21 is completed with commit evidence.
- Required earlier module interfaces and native-development build harness pass.
- External prerequisite: Agent Trujillo care-space, child, consent, and child-context contracts.

## Exit gate

A guardian can create or join care context and add a child through resumable, consented, unambiguous screens without mixing identities. Every indexed leaf is completed with fresh unit, integration, isolation, accessibility, privacy, and both-platform evidence.

## Dependency graph

The initial execution graph is intentionally sequential: each leaf depends on the immediately preceding leaf and blocks the next. This conservative baseline prevents route, barrel, provider, fixture, copy, dependency, and native-configuration collisions. The root may add parallel groups only through an amendment that proves disjoint paths and public interfaces.

## Approved future parallel groups

None in the initial executable graph. Fresh Luna workers execute one atomic leaf at a time until a root-approved amendment proves safe concurrency.

## Work-unit index

| ID | Outcome | Kind | Execution | Depends on |
|---|---|---|---|---|
| [CR-05-01](01-onboarding-state-machine.md) | Implement the onboarding state machine | flow | sequential | CR-04-21 |
| [CR-05-02](02-onboarding-draft.md) | Persist and migrate onboarding drafts | local-storage-change | sequential | CR-05-01 |
| [CR-05-03](03-welcome-screen.md) | Build the onboarding welcome screen | screen | sequential | CR-05-02 |
| [CR-05-04](04-country-of-care-screen.md) | Build the country-of-care screen | screen | sequential | CR-05-03 |
| [CR-05-05](05-timezone-screen.md) | Build the timezone confirmation screen | screen | sequential | CR-05-04 |
| [CR-05-06](06-consent-overview-screen.md) | Build the consent overview screen | screen | sequential | CR-05-05 |
| [CR-05-07](07-privacy-consent-screen.md) | Build the privacy consent detail screen | screen | sequential | CR-05-06 |
| [CR-05-08](08-care-space-choice-screen.md) | Build the care-space choice screen | screen | sequential | CR-05-07 |
| [CR-05-09](09-create-care-space-screen.md) | Build the create-care-space screen | screen | sequential | CR-05-08 |
| [CR-05-10](10-child-identity-screen.md) | Build the child identity screen | screen | sequential | CR-05-09 |
| [CR-05-11](11-birth-date-screen.md) | Build the birth-date screen | screen | sequential | CR-05-10 |
| [CR-05-12](12-reference-sex-screen.md) | Build the reference-sex screen | screen | sequential | CR-05-11 |
| [CR-05-13](13-prematurity-question-screen.md) | Build the prematurity question screen | screen | sequential | CR-05-12 |
| [CR-05-14](14-gestational-age-screen.md) | Build the gestational-age screen | screen | sequential | CR-05-13 |
| [CR-05-15](15-allergies-screen.md) | Build the declared allergies and intolerances screen | screen | sequential | CR-05-14 |
| [CR-05-16](16-guardian-relationship-screen.md) | Build the guardian relationship screen | screen | sequential | CR-05-15 |
| [CR-05-17](17-review-screen.md) | Build the onboarding review and confirmation screen | screen | sequential | CR-05-16 |
| [CR-05-18](18-onboarding-submit.md) | Implement idempotent onboarding submission | transport-contract | sequential | CR-05-17 |
| [CR-05-19](19-onboarding-success-screen.md) | Build the onboarding success screen | screen | sequential | CR-05-18 |
| [CR-05-20](20-add-sibling-flow.md) | Implement the add-sibling onboarding variant | flow | sequential | CR-05-19 |
| [CR-05-21](21-edit-child-screen.md) | Build the child profile edit screen | screen | sequential | CR-05-20 |
| [CR-05-22](22-onboarding-recovery.md) | Implement onboarding resume and conflict recovery | flow | sequential | CR-05-21 |
| [CR-05-23](23-onboarding-gate.md) | Close the onboarding and care-space gate | release-gate | sequential | CR-05-22 |
| [CR-05-24](24-add-sibling-persistence-and-route.md) | Complete add-sibling persistence and ordered onboarding route | transport-contract | sequential | CR-05-23 |

## Root-authorized add-sibling correction — 2026-09-02

`CR-05-24` corrects the gap found after the historical gate: the selector previously routed into the initial onboarding draft, which could submit with missing country/timezone and report `invalid draft`. The correction gives sibling creation its own route and transport boundary, prepopulates and validates care context, and makes the five logical phases monotonic. It depends on backend `AT-11-22`; the leaf remains in review pending linked migration and native acceptance evidence.

## Module verification

Run focused tests, all src/modules/onboarding and src/screens/onboarding tests, npm run verify, privacy/secret scans, external fixture compatibility, and declared iOS/Android development-build scenarios.

## Handoff

Completion unblocks CR-07-01, CR-08-01, CR-09-01, CR-10-01, CR-11-01, and CR-12-01. Stable interfaces remain behind src/modules/onboarding; later screens cannot bypass them.

## Root-authorized persistence correction (2026-08-29)

`CR-05-18` is completed under the explicitly user-authorized Android development-build acceptance scope. Its submit path depends on Agent Trujillo `AT-11-19`, uses the authenticated guardian context, validates the versioned response, and does not write clinical tables directly or fabricate resource IDs. The local Postgres fixture, idempotent HTTP replay, and real Android persistence evidence are recorded in the leaf; iOS evidence remains intentionally deferred. The module gate remains open until CR-05-19 through CR-05-23 are completed.

`CR-05-19` is completed in mobile commit `1802fb5` under the same Android-scoped acceptance. The success route presents only the confirmed active child and care space, fails closed without that context, clears the onboarding draft at the final action, and prevents duplicate navigation. The module gate remains open for CR-05-20 through CR-05-23.

`CR-05-20` is completed in mobile commit `e7201f6` under the same Android-scoped acceptance. `AddSiblingFlow` is a pure, versioned boundary that reuses account consent, preserves the current child until explicit confirmation, rejects foreign or stale scope, and clears ephemeral draft state on cancellation or fail-closed paths. It introduces no backend, persistence, route, UI, native, or dependency change. The module gate remains open for CR-05-21 through CR-05-23.

`CR-05-21` is completed in mobile commit `de80b94` under the same Android-scoped acceptance. The child edit screen exposes only approved mutable fields, keeps birth date and reference sex protected, requires explicit confirmation, submits an immutable versioned payload, fails closed on foreign scope, and represents loading, empty, validation, pending, retryable, unauthorized, revoked, offline, stale, and unavailable outcomes without direct clinical queries. The module gate remains open for CR-05-22 and CR-05-23; iOS evidence remains intentionally deferred under the user-authorized scope.

`CR-05-22` is completed in mobile commit `177c3f6` under the same Android-scoped acceptance. The recovery boundary validates and immutably snapshots drafts, requires an explicit pre-care-space or scoped authorization context, rejects newer/expired/corrupt data, resolves membership/care-space/duplicate/backend conflicts, and makes cancellation, stale responses, retries, scope changes, and permanent failures fail closed. The module gate remains open only for CR-05-23; iOS evidence remains intentionally deferred under the user-authorized scope.
