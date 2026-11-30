---
id: CR-05-20
title: Implement the add-sibling onboarding variant
module: 05-onboarding-care-spaces-and-children
work_unit_type: flow
status: completed
execution: sequential
parallel_group: null
depends_on:
  - CR-05-19
blocks:
  - CR-05-21
external_dependencies: []
worker:
  model: gpt-5.6-luna
  reasoning: max
platforms: [ios, android]
ui_strategy:
  base: creciendo-ui
  native_controls: expo-ui-when-superior
  navigation: expo-router
clinical_risk: none
security_risk: high
privacy_risk: high
database_change: false
requires_clinical_approval: false
requires_design_approval: false
device_capabilities: []
offline_behavior: unsupported
touches:
  create:
    - src/modules/onboarding/add-sibling-flow.ts
  modify: []
  delete: []
  test:
    - src/modules/onboarding/add-sibling-flow.test.ts
exclusive_paths:
  - src/modules/onboarding/add-sibling-flow.ts
  - src/modules/onboarding/add-sibling-flow.test.ts
forbidden_paths: [.env*, ios/**, android/**, supabase/**]
commit:
  message: "feat(onboarding): add sibling flow"
---

## Outcome

Implement the add-sibling onboarding variant as an independently reviewable flow.

## Why this exists

Reuse child steps without repeating account consent incorrectly, preserve active child, and switch only after explicit confirmation.

## User and system behavior

The unit defines success, initial/loading, empty, validation, pending, cancellation, retry, stale, offline, unauthorized, revoked, and permanent failure states that apply. Screen work uses explicit native navigation and never renders data from an old guardian or child scope.

## Prerequisites

- CR-05-19 completed with evidence.
- Required external contract or provider configuration is available through fixtures before live verification.
- Path ownership is disjoint and no remote mutation is implied.

## Mandatory reading

- AGENTS.md, ROADMAP.md, roadmap/README.md, and roadmap/05-onboarding-care-spaces-and-children/README.md
- Exact Expo SDK 57 pages for every package/API used
- Relevant BNA component and Supabase documentation for UI or Auth work
- Existing module interfaces, fixtures, and Agent Trujillo contract named in frontmatter

## Scope

- Reuse child steps without repeating account consent incorrectly, preserve active child, and switch only after explicit confirmation.
- Define exact TypeScript contracts, closed states, errors, cancellation, cleanup, and consumers.
- Write behavior-first tests and mobile accessibility assertions.
- Verify iOS and Android development-build behavior where native or visual.

## Out of scope

- Backend implementation, direct clinical calculation, generic Supabase clinical queries, commerce, web, publication, and undeclared adjacent screens.
- Remote project/provider mutation without explicit authority.

## Allowed files

- src/modules/onboarding/add-sibling-flow.ts
- src/modules/onboarding/add-sibling-flow.test.ts

## Forbidden files and operations

- No environment values, service-role/provider secrets, direct generated-native edits, web code, or unapproved remote changes.
- No clinical/user payload in logs, analytics, filenames, screenshots, or test output.
- No undeclared path or dependency.

## Interfaces and types

- Export AddSiblingFlow service/types from the declared feature boundary.
- Inputs and results are immutable, versioned at trust boundaries, and use discriminated unions for non-success states.
- Screens consume module interfaces; they do not call Supabase Database or raw fetch directly.

## Technical design

- Keep route files thin; locate behavior in the module/screen files declared above.
- Validate untrusted storage, deep-link, network, and native results before state changes.
- Make cancellation and scope changes first-class; reject late results.
- Use BNA open code and Expo native APIs only after exact version/dependency review.
- Prefer the smallest deep module interface and deterministic pure transformations.

## Device data and Storage contract

No persistent device data is introduced beyond explicitly named existing adapters. Ephemeral values are bounded, scope-tagged, and cleared on cancellation/logout.

## Authorization and isolation

Supabase Auth identifies the guardian; backend/RLS contracts authorize resources. Route guards and local IDs are not authority. Guardian, care space, child, conversation, and document scope are rechecked at every declared boundary, and late work from an old scope is discarded.

## Clinical safety rules

The unit does not calculate clinical results. Guardian observations remain labelled, unknown/missing backend data fails closed, and no UI wording implies diagnosis, prescription, monitoring, or clinician contact.

## Platform and accessibility contract

Use VoiceOver/TalkBack roles, names, values, states, focus order, live announcements, Dynamic Type, contrast, reduced motion, 44-point targets, keyboard/safe-area handling, iOS dismiss behavior, and Android back behavior. Platform-specific UI may differ without semantic drift.

## Failure modes

- Invalid config/schema/link/file/event: reject before state mutation with a safe typed error.
- Expired/revoked/foreign scope: clear protected UI and deny without existence leak.
- Network interruption or backgrounding: cancel or resume only according to the explicit idempotency contract.
- Permission/provider/platform unavailable: show the approved alternative or keep the leaf blocked.
- Cleanup failure: fail closed and retain no visible stale protected data.

## Implementation sequence

1. Claim paths and verify dependencies/fixtures.
2. Write failing state, interaction, isolation, and accessibility tests.
3. Run focused tests and preserve expected failure.
4. Implement schemas/types and the smallest pure state transitions.
5. Add native/UI/transport integration without bypassing module boundaries.
6. Run focused tests, module tests, typecheck, lint, architecture, Expo checks, and platform scenarios.
7. Self-review evidence and stop for root review without committing.

## Unit and integration tests

- The declared tests cover every state/result union, cancellation, retry, stale response, double action, cleanup, and malformed input.
- Screens cover role/name/value, focus, large text, keyboard, dark/contrast/reduced motion, and both platform branches.
- Transport/storage uses deterministic fixtures; no test needs production credentials.

## Adversarial and platform cases

Rapid repeated actions, logout during work, sibling switch, expired context, cold/warm deep link, process background, clock/timezone change, corrupt local value, malformed response, maximum text, RTL-safe layout, denied permission, and platform cancellation are tested where relevant.

## Manual verification

Run the focused tests and complete npm run verify. Exercise the route or capability in iOS and Android development builds using non-production fixtures/accounts. Record only privacy-safe platform and result evidence.

## Completion evidence

Changed paths, commands, exit codes, test counts, external fixture version, accessibility results, platform build/app commit, cleanup proof, staged diff/secret scan, and focused commit are recorded. Missing external or platform evidence keeps the leaf blocked.

## Commit protocol

Stage only declared paths; review names, diff check, full diff, secrets, binaries, generated artifacts, and privacy output. Root commit: feat(onboarding): add sibling flow

## Completion checklist

- [x] Exact outcome, API, states, and non-goals are implemented.
- [x] Tests prove success, failure, cancellation, isolation, and malformed/stale input handling. Accessibility is not applicable to this pure module leaf; screen semantics remain owned by CR-05-21.
- [x] Android-scoped acceptance is recorded. This leaf adds no native or visual surface; iOS evidence remains intentionally deferred under the user's approved scope.
- [x] No web, secret, stale protected data, direct transport, persistence, or undeclared path is present.
- [x] Root review records commit and evidence.

## Root verification (2026-08-30)

- Commit: `e7201f6` (`feat(onboarding): add sibling flow`); changed paths are limited to `src/modules/onboarding/add-sibling-flow.ts` and `src/modules/onboarding/add-sibling-flow.test.ts`.
- Focused test: `13/13` tests passed. Full mobile suite: `255/255` suites and `700/700` tests passed.
- `npm run typecheck`: passed. Scoped ESLint: passed. Full `npm run lint`: passed with `0` errors and `29` pre-existing warnings. `npx expo install --check`, `npx expo-doctor` (`21/21`), `verify:native-only`, and `verify:routes` passed.
- `npm run verify:scope` remains blocked only by the pre-existing tracked `.env`; it was not touched by this leaf. No external fixture or backend mutation is required for this deterministic flow (`external_dependencies: []`, `database_change: false`).
- The flow exposes the stable `AddSiblingFlow` export and preserves `CreciendoAddSiblingFlow` as a compatibility alias. It reuses account consent, binds drafts/results to the existing care-space, rejects malformed/foreign/stale responses, supports retry/cancel cleanup, and changes the active child only after explicit confirmation.
- The Android development-build harness remains the accepted platform scope from the preceding onboarding evidence; this leaf has no route, UI, native, or dependency change requiring a new device scenario. iOS remains intentionally unevidenced per user authorization. A delegated review attempt timed out; root review and reproducible checks were completed locally.

## Handoff

Stable export: AddSiblingFlow; the module gate remains CR-05-23.
