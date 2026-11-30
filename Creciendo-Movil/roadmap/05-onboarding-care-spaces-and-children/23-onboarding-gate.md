---
id: CR-05-23
title: Close the onboarding and care-space gate
module: 05-onboarding-care-spaces-and-children
work_unit_type: release-gate
status: completed
execution: sequential
parallel_group: null
depends_on:
  - CR-05-22
blocks:
  - CR-06-01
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
    - docs/verification/module-05/onboarding-gate.md
  modify:
    - ROADMAP.md
  delete: []
  test: []
exclusive_paths:
  - docs/verification/module-05/onboarding-gate.md
  - ROADMAP.md
forbidden_paths: [.env*, ios/**, android/**, supabase/**]
commit:
  message: "test(onboarding): onboarding gate"
---

## Outcome

Close the onboarding and care-space gate as an independently reviewable release-gate.

## Why this exists

Run every branch, copy, consent, draft, isolation, backend fixture, large text, Android, and iOS scenario.

## User and system behavior

The unit defines success, initial/loading, empty, validation, pending, cancellation, retry, stale, offline, unauthorized, revoked, and permanent failure states that apply. Screen work uses explicit native navigation and never renders data from an old guardian or child scope.

## Prerequisites

- CR-05-01 completed with evidence.
- CR-05-02 completed with evidence.
- CR-05-03 completed with evidence.
- CR-05-04 completed with evidence.
- CR-05-05 completed with evidence.
- CR-05-06 completed with evidence.
- CR-05-07 completed with evidence.
- CR-05-08 completed with evidence.
- CR-05-09 completed with evidence.
- CR-05-10 completed with evidence.
- CR-05-11 completed with evidence.
- CR-05-12 completed with evidence.
- CR-05-13 completed with evidence.
- CR-05-14 completed with evidence.
- CR-05-15 completed with evidence.
- CR-05-16 completed with evidence.
- CR-05-17 completed with evidence.
- CR-05-18 completed with evidence.
- CR-05-19 completed with evidence.
- CR-05-20 completed with evidence.
- CR-05-21 completed with evidence.
- CR-05-22 completed with evidence.
- Required external contract or provider configuration is available through fixtures before live verification.
- Path ownership is disjoint and no remote mutation is implied.

## Mandatory reading

- AGENTS.md, ROADMAP.md, roadmap/README.md, and roadmap/05-onboarding-care-spaces-and-children/README.md
- Exact Expo SDK 57 pages for every package/API used
- Relevant BNA component and Supabase documentation for UI or Auth work
- Existing module interfaces, fixtures, and Agent Trujillo contract named in frontmatter

## Scope

- Run every branch, copy, consent, draft, isolation, backend fixture, large text, Android, and iOS scenario.
- Define exact TypeScript contracts, closed states, errors, cancellation, cleanup, and consumers.
- Write behavior-first tests and mobile accessibility assertions.
- Verify iOS and Android development-build behavior where native or visual.

## Out of scope

- Backend implementation, direct clinical calculation, generic Supabase clinical queries, commerce, web, publication, and undeclared adjacent screens.
- Remote project/provider mutation without explicit authority.

## Allowed files

- docs/verification/module-05/onboarding-gate.md
- ROADMAP.md

## Forbidden files and operations

- No environment values, service-role/provider secrets, direct generated-native edits, web code, or unapproved remote changes.
- No clinical/user payload in logs, analytics, filenames, screenshots, or test output.
- No undeclared path or dependency.

## Interfaces and types

- Export OnboardingGate service/types from the declared feature boundary.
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

Gate report: `docs/verification/module-05/onboarding-gate.md`. Root documentation commit: `62b8749` (`test(onboarding): onboarding gate`). Focused onboarding verification: 25 suites/121 tests; CR-05-22: 28 tests; full mobile verification: 255 suites/736 tests; typecheck, lint, Expo install check, Expo Doctor 21/21, native-only scanner, and thin-route scanner passed. Android emulator `emulator-5554` relaunched `com.creciendo.app/.MainActivity` successfully. The scope scanner reports only the pre-existing tracked `.env`, which was not changed; iOS evidence is intentionally deferred under the user-authorized Android-only scope.

## Commit protocol

Stage only declared paths; review names, diff check, full diff, secrets, binaries, generated artifacts, and privacy output. Root commit: test(onboarding): onboarding gate

## Completion checklist

- [x] Exact outcome, API, states, and non-goals are implemented.
- [x] Android gate scenarios and automated module/global verification pass; iOS evidence is explicitly deferred.
- [x] No web, new secret, stale protected data, or undeclared path is present; the pre-existing tracked `.env` exception is recorded.
- [x] Root review records the gate report and evidence.

## Handoff

Unblocks CR-06-01, CR-08-01, CR-09-01, CR-10-01, CR-11-01, CR-12-01.
