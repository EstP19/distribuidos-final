---
id: CR-08-20
title: Close the anthropometry and growth gate
module: 08-anthropometry-and-growth
work_unit_type: release-gate
status: blocked
blocker: CR-08-19 is blocked by the unresolved sequential confirmation flow and approved backend growth-summary contract; the Module 08 release gate cannot close without clinical package, copy, backend, and platform evidence.
execution: sequential
parallel_group: null
depends_on:
  - CR-08-19
blocks:
  - CR-13-01
external_dependencies: []
worker:
  model: gpt-5.6-luna
  reasoning: max
platforms: [ios, android]
ui_strategy: { base: creciendo-ui, native_controls: expo-ui-when-superior, navigation: expo-router }
clinical_risk: critical
security_risk: high
privacy_risk: high
database_change: false
requires_clinical_approval: true
requires_design_approval: false
device_capabilities: []
offline_behavior: unsupported
touches:
  create:
    - docs/verification/module-08/growth-gate.md
  modify:
    - ROADMAP.md
  delete: []
  test: []
exclusive_paths:
  - docs/verification/module-08/growth-gate.md
  - ROADMAP.md
forbidden_paths: [.env*, ios/**, android/**, supabase/**, agent/**]
commit:
  message: "test(growth): growth gate"
---

## Outcome

Close the anthropometry and growth gate as a versioned, child-scoped, independently verifiable release-gate.

## Why this exists

Run OMS/CDC shared fixtures, units, corrected age, chart accessibility, extreme values, isolation, export, clinical copy, Android, and iOS evidence.

## User and system behavior

Success, loading, empty, stale, validation, confirmation, pending, cancellation, retry, unavailable-rule, professional-review, abstention, unauthorized, revoked, and offline states are explicit where applicable. The active child and source/version remain visible at every clinical decision point.

## Prerequisites

- CR-08-01 completed with commit evidence.
- CR-08-02 completed with commit evidence.
- CR-08-03 completed with commit evidence.
- CR-08-04 completed with commit evidence.
- CR-08-05 completed with commit evidence.
- CR-08-06 completed with commit evidence.
- CR-08-07 completed with commit evidence.
- CR-08-08 completed with commit evidence.
- CR-08-09 completed with commit evidence.
- CR-08-10 completed with commit evidence.
- CR-08-11 completed with commit evidence.
- CR-08-12 completed with commit evidence.
- CR-08-13 completed with commit evidence.
- CR-08-14 completed with commit evidence.
- CR-08-15 completed with commit evidence.
- CR-08-16 completed with commit evidence.
- CR-08-17 completed with commit evidence.
- CR-08-18 completed with commit evidence.
- CR-08-19 completed with commit evidence.
- The external Agent Trujillo contract, deterministic fixtures, approved clinical package, and required copy are available before live/clinical completion.
- No worker edits backend, Supabase schema, or clinical package from this repository.

## Mandatory reading

- AGENTS.md, ROADMAP.md, roadmap/README.md, and roadmap/08-anthropometry-and-growth/README.md
- Matching Agent Trujillo API/presenter/package contract and shared fixtures
- Approved clinical copy artifact with jurisdiction, version, approver, effective date, and checksum
- Exact Expo 57 and BNA docs for used UI/native libraries
- Existing module interfaces, active-child contract, and private-document contract where used

## Scope

- Run OMS/CDC shared fixtures, units, corrected age, chart accessibility, extreme values, isolation, export, clinical copy, Android, and iOS evidence.
- Define immutable TypeScript schemas and all non-success states.
- Preserve guardian observation, source fact, deterministic evaluation, and educational presentation as separate types.
- Add behavior, isolation, clinical-negative, accessibility, and platform tests.

## Out of scope

- Mobile clinical calculation, diagnosis, prescription, treatment selection, direct clinical-table queries, backend changes, web, commerce, publication, and clinician workflow.
- Automatic confirmation of OCR, model, image, or guardian-derived data.

## Allowed files

- docs/verification/module-08/growth-gate.md
- ROADMAP.md

## Forbidden files and operations

No secrets, environment values, generated native edits, backend/package mutations, unapproved copy, unknown-license assets, PHI in logs/evidence, or undeclared paths. Never change Agent Trujillo or Supabase from this leaf.

## Interfaces and types

Export GrowthGate types/service from the feature boundary. Trust-boundary responses are runtime validated, versioned, child-scoped, source-labelled, and exhaustive. Screens consume interfaces rather than raw fetch or Supabase Database.

## Technical design

Route files are thin. Pure adapters preserve backend values and reject unknown versions; they never repair or recalculate clinical output. Commands use confirmation and idempotency. Queries/streams cancel on child or guardian change. BNA/Expo components remain behind Creciendo UI.

## Device data and Storage contract

No new clinical source of truth is stored locally. Approved cache/temp data is bounded, tagged with scope/version, and cleared on expiry, cancellation, logout, revocation, or child switch.

## Authorization and isolation

Bearer identity, care-space membership, signed child context, resource ownership, and active session are distinct. Every request and late response is checked against immutable scope. Foreign, sibling, revoked, expired, and missing resources fail without existence disclosure.

## Clinical safety rules

The client never calculates, diagnoses, prescribes, declares safety, converts an observation into a confirmed fact, or changes backend classification. Missing rules/sources/data cause unavailable, abstention, or professional-review UI. Emergency copy, if returned, contains no action beyond going to emergency care.

## Platform and accessibility contract

All statuses use text and icon as well as color. VoiceOver/TalkBack expose names, values, states, units, dates, source and focus order. Support maximum text, contrast, reduced motion, 44-point targets, keyboards, safe areas, iOS dismiss and Android back. Charts/content have a non-visual equivalent.

## Failure modes

Malformed/unknown contract, stale package, missing source, insufficient data, revoked scope, conflict, duplicate command, offline interruption, expired signed URL, denied permission, and native cancellation fail safely without invented output or stale child data.

## Implementation sequence

1. Verify external contracts, approvals, fixtures, local dependencies, and path claim.
2. Write failing positive, negative, boundary, isolation, and accessibility tests.
3. Implement schemas and pure adapters before UI or side effects.
4. Implement the smallest screen/service with explicit states and cancellation.
5. Run focused and module tests; do not weaken clinical negative assertions.
6. Run typecheck, lint, architecture, privacy, Expo, and both-platform scenarios.
7. Self-review evidence and submit to root review without committing.

## Unit and integration tests

Tests cover every result/status, units/dates/source, missing and unknown package, confirmation/idempotency, double action, cancellation, logout, sibling switch, malformed fixtures, approved copy checksum, accessibility semantics, and iOS/Android branches.

## Adversarial and platform cases

Extreme/boundary values, stale measurements, conflicting sources, prompt/OCR text, rapid switching, delayed response, process background, timezone/DST where relevant, maximum text, screen reader, dark/high contrast, reduced motion, and offline retry cannot change clinical meaning or leak scope.

## Manual verification

Use approved non-production fixtures/accounts in iOS and Android development builds. Verify every state, child switch during work, screen reader reading of units/status/source, approved copy artifact, and privacy-safe logs. Never use web acceptance.

## Completion evidence

Record external contract/package/copy versions and checksums, commands/exit codes/test counts, clinical negative results, isolation results, accessibility evidence, platform build/app commit, asset licenses, changed paths, staged secret/privacy scan, and focused commit. Missing approval keeps the leaf blocked.

## Commit protocol

Stage only declared paths; review names, diff check, clinical copy/checksum, fixtures, secrets, binaries, generated artifacts, and privacy output. Root commit: test(growth): growth gate

## Completion checklist

- [ ] Backend values are preserved and never recalculated.
- [ ] Positive, negative, boundary, isolation, and accessibility tests pass.
- [ ] Clinical copy/package approvals are exact where required.
- [ ] iOS and Android development-build evidence passes.
- [ ] No secret, PHI log, web path, unknown asset, or undeclared change exists.
- [ ] Root records commit and evidence.

## Handoff

Unblocks CR-13-25, CR-14-18.
