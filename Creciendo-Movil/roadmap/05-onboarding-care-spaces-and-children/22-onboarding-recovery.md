---
id: CR-05-22
title: Implement onboarding resume and conflict recovery
module: 05-onboarding-care-spaces-and-children
work_unit_type: flow
status: completed
execution: sequential
parallel_group: null
depends_on:
  - CR-05-21
blocks:
  - CR-05-23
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
    - src/modules/onboarding/onboarding-recovery.ts
  modify: []
  delete: []
  test:
    - src/modules/onboarding/onboarding-recovery.test.ts
exclusive_paths:
  - src/modules/onboarding/onboarding-recovery.ts
  - src/modules/onboarding/onboarding-recovery.test.ts
forbidden_paths: [.env*, ios/**, android/**, supabase/**]
commit:
  message: "feat(onboarding): onboarding recovery"
---

## Outcome

Implement onboarding resume and conflict recovery as an independently reviewable flow.

## Why this exists

Handle expired draft, changed membership, deleted care space, duplicate child suspicion, backend conflict, and newer app schema.

## User and system behavior

The unit defines success, initial/loading, empty, validation, pending, cancellation, retry, stale, offline, unauthorized, revoked, and permanent failure states that apply. Screen work uses explicit native navigation and never renders data from an old guardian or child scope.

## Prerequisites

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
- CR-05-02 completed with evidence.
- Required external contract or provider configuration is available through fixtures before live verification.
- Path ownership is disjoint and no remote mutation is implied.

## Mandatory reading

- AGENTS.md, ROADMAP.md, roadmap/README.md, and roadmap/05-onboarding-care-spaces-and-children/README.md
- Exact Expo SDK 57 pages for every package/API used
- Relevant BNA component and Supabase documentation for UI or Auth work
- Existing module interfaces, fixtures, and Agent Trujillo contract named in frontmatter

## Scope

- Handle expired draft, changed membership, deleted care space, duplicate child suspicion, backend conflict, and newer app schema.
- Define exact TypeScript contracts, closed states, errors, cancellation, cleanup, and consumers.
- Write behavior-first tests and mobile accessibility assertions.
- Verify iOS and Android development-build behavior where native or visual.

## Out of scope

- Backend implementation, direct clinical calculation, generic Supabase clinical queries, commerce, web, publication, and undeclared adjacent screens.
- Remote project/provider mutation without explicit authority.

## Allowed files

- src/modules/onboarding/onboarding-recovery.ts
- src/modules/onboarding/onboarding-recovery.test.ts

## Forbidden files and operations

- No environment values, service-role/provider secrets, direct generated-native edits, web code, or unapproved remote changes.
- No clinical/user payload in logs, analytics, filenames, screenshots, or test output.
- No undeclared path or dependency.

## Interfaces and types

- Export OnboardingRecovery service/types from the declared feature boundary.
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

Changed paths: `src/modules/onboarding/onboarding-recovery.ts` and `src/modules/onboarding/onboarding-recovery.test.ts` only. Focused commit: `177c3f6` (`feat(onboarding): onboarding recovery`). Focused verification: 28/28 tests passed; onboarding module verification: 25 suites/121 tests passed; full mobile verification: 255/255 suites and 736/736 tests passed; `npm run typecheck`, `npm run lint`, `npx expo install --check`, and `npx expo-doctor` (21/21) passed; native-only and thin-route scanners passed. Android emulator `emulator-5554` was online and `com.creciendo.app/.MainActivity` relaunched successfully after force-stop with no new fatal startup exception observed. The scope scanner still reports the pre-existing tracked `.env`; no environment file, secret, generated native file, backend, or remote state was changed. iOS development-build evidence remains intentionally deferred under the user-authorized Android-only acceptance scope.

## Commit protocol

Stage only declared paths; review names, diff check, full diff, secrets, binaries, generated artifacts, and privacy output. Root commit: feat(onboarding): onboarding recovery

## Completion checklist

- [x] Exact outcome, API, states, and non-goals are implemented.
- [x] Tests prove success, failure, cancellation, isolation, and malformed-input handling.
- [x] Android obligation passes under the user-authorized local acceptance scope; iOS evidence is explicitly deferred.
- [x] No web, new secret, stale protected data, or undeclared implementation path is present; the pre-existing tracked `.env` scope exception is recorded.
- [x] Root review records commit and evidence.

## Handoff

Stable export: OnboardingRecovery; the module gate remains CR-05-23.
