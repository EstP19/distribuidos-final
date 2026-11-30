---
id: CR-08-21
title: Renew expiring child context for growth requests
module: 08-anthropometry-and-growth
work_unit_type: transport-contract
status: completed
execution: sequential
parallel_group: null
depends_on:
  - CR-08-09
blocks: []
external_dependencies: []
worker:
  model: gpt-5.6-luna
  reasoning: max
platforms: [android]
ui_strategy:
  base: creciendo-ui
  native_controls: expo-ui-when-superior
  navigation: expo-router
clinical_risk: high
security_risk: critical
privacy_risk: high
database_change: false
requires_clinical_approval: false
requires_design_approval: false
device_capabilities: []
offline_behavior: unsupported
touches:
  create: []
  modify:
    - src/modules/growth/growth-store.ts
  delete: []
  test:
    - src/modules/growth/growth-store.test.ts
exclusive_paths:
  - src/modules/growth/growth-store.ts
  - src/modules/growth/growth-store.test.ts
forbidden_paths: [.env*, ios/**, android/**, supabase/**, agent/**]
commit:
  message: "fix(growth): renew expired child context"
---

## Outcome

Ensure every runtime growth history, summary, and confirmed measurement request uses a fresh signed child context without changing the active child or care-space scope.

## Why this exists

Agent Trujillo child-context tokens expire after 120 seconds. Reusing the token held by the dashboard caused a valid Android session to receive an authorization failure when a guardian saved a measurement later.

## User and system behavior

The runtime growth store obtains a new child context before each growth read or confirmed write, updates the in-memory active-child token only when the same child and care space remain active, and exposes a safe retryable error when renewal fails. A late renewal cannot restore a previous child.

## Prerequisites

- CR-08-09 is completed.
- The Agent Trujillo `creciendo.channel.v1` child-context endpoint is available in the configured local development environment.
- The existing active-child and growth transport contracts remain unchanged.

## Mandatory reading

- AGENTS.md, ROADMAP.md, roadmap/README.md, and roadmap/08-anthropometry-and-growth/README.md
- CR-08-09 and CR-08-10 contracts
- `src/modules/dashboard/child-context-client.ts`
- `src/modules/dashboard/active-child-state.ts`
- `src/modules/growth/growth-client.ts`
- Agent Trujillo child-context and anthropometry contracts
- Exact installed Expo SDK 57 and React Native package APIs used by the existing implementation

## Scope

- Renew the signed child context before runtime growth history, summary, and measurement requests.
- Preserve guardian, care-space, child, and request-generation isolation during renewal.
- Add deterministic success and stale-refresh regression tests.

## Out of scope

- Clinical calculations, growth-package activation, chart semantics, backend changes, Supabase migrations, web, iOS evidence, and offline writes.
- Extending the lifetime of a child-context token or bypassing backend authorization.

## Allowed files

- src/modules/growth/growth-store.ts
- src/modules/growth/growth-store.test.ts

## Forbidden files and operations

No secrets, environment changes, generated native edits, backend/package mutations, remote Supabase operations, clinical copy changes, PHI in logs, or undeclared path changes.

## Interfaces and types

Use the existing `CreciendoChildContextClient`, `AcquireChildContextRequest`, `AcquireChildContextResult`, and `ActiveChildScope` interfaces. No new authority is introduced and no route parameter is treated as authorization.

## Technical design

The runtime singleton enables context renewal. Test-created stores may inject a context-acquisition function. The store checks the active child again after the asynchronous renewal before publishing the new token or submitting a command; all growth requests then receive the renewed scope.

## Device data and Storage contract

No new persisted data is introduced. The renewed token remains in the existing in-memory active-child state and is cleared by the existing logout and scope-cleanup behavior.

## Authorization and isolation

Renewal uses the current guardian session and the current care-space/child identifiers. If the active child changes while renewal is pending, the result is rejected and cannot overwrite the new scope or submit a command for the old child.

## Clinical safety rules

This amendment changes authorization freshness only. It does not calculate, classify, interpret, or present any clinical result and does not activate the DEV_ONLY evaluator or a production growth package.

## Platform and accessibility contract

No visual surface changes. Existing loading, error, retry, accessibility, keyboard, safe-area, and Android back behavior remain unchanged and are covered by the affected module suite.

## Failure modes

Missing session, denied renewal, network failure, cancellation, and stale child changes fail without sending the growth command. Existing safe error and retry behavior remains in place.

## Implementation sequence

1. Reproduce the expired-token write failure against local Docker services.
2. Add failing context-renewal and stale-refresh tests.
3. Implement renewal at the growth-store request boundary.
4. Run focused growth tests, full mobile tests, typecheck, lint, Expo checks, and Android authenticated verification.
5. Review changed paths and record local-only evidence.

## Unit and integration tests

Tests cover context renewal before a command and rejection of a late renewal after a child switch. The existing growth module and full mobile suites cover command validation, idempotency, response parsing, and scope isolation.

## Adversarial and platform cases

The implementation covers the 120-second token window, renewal failure, cancellation, late completion, rapid child switching, and a valid Android development-build write after context expiry.

## Manual verification

On Android emulator `emulator-5554`, sign in to the local `DEV_ONLY` account, open growth history, submit a weight after the prior context window has elapsed, and verify return to history and backend persistence. No hosted Supabase service is used.

## Completion evidence

The focused regression passed 9/9 tests; the growth module passed 21/21 suites and 107/107 tests; the full mobile suite passed 259/259 suites and 811/811 tests; typecheck, lint, `npx expo install --check`, and `npx expo-doctor` passed. Android accepted 12.7 kg and 12.8 kg after context expiry; the local probe reports six persisted measurements and six DEV_ONLY points. No remote mutation occurred.

## Commit protocol

Stage only the two declared source/test paths, run `git diff --cached --check`, scan staged content for secrets and artifacts, review the staged diff, and use `fix(growth): renew expired child context`.

## Completion checklist

- [x] Growth reads and writes renew the short-lived context in the runtime singleton.
- [x] A stale renewal cannot overwrite the active child or submit an old-child command.
- [x] Focused, module, full mobile, typecheck, lint, Expo, and Android checks pass.
- [x] No clinical package, backend schema, remote service, or native generated file changed.
- [x] Local-only evidence is recorded and the formal clinical gate remains unchanged.

## Handoff

The growth transport now remains usable across child-context expiry. CR-08-20 remains blocked only by its independent clinical package, copy, backend evaluation, and platform release evidence requirements.
