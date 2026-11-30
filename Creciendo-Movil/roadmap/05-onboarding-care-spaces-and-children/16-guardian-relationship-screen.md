---
id: CR-05-16
title: Build the guardian relationship screen
module: 05-onboarding-care-spaces-and-children
work_unit_type: screen
status: completed
execution: sequential
parallel_group: null
depends_on:
  - CR-05-15
blocks:
  - CR-05-17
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
requires_design_approval: true
device_capabilities: []
offline_behavior: unsupported
touches:
  create:
    - src/app/(onboarding)/guardian-relationship.tsx
    - src/screens/onboarding/GuardianRelationshipScreenScreen.tsx
  modify: []
  delete: []
  test:
    - src/screens/onboarding/GuardianRelationshipScreenScreen.test.tsx
exclusive_paths:
  - src/app/(onboarding)/guardian-relationship.tsx
  - src/screens/onboarding/GuardianRelationshipScreenScreen.tsx
  - src/screens/onboarding/GuardianRelationshipScreenScreen.test.tsx
forbidden_paths: [.env*, ios/**, android/**, supabase/**]
commit:
  message: "feat(onboarding): guardian relationship screen"
---

## Outcome

Build the guardian relationship screen as an independently reviewable screen.

## Why this exists

Capture relationship/permission context with inclusive terms and no implication that the value grants backend authority.

## User and system behavior

The unit defines success, initial/loading, empty, validation, pending, cancellation, retry, stale, offline, unauthorized, revoked, and permanent failure states that apply. Screen work uses explicit native navigation and never renders data from an old guardian or child scope.

## Prerequisites

- CR-05-02 completed with evidence.
- Required external contract or provider configuration is available through fixtures before live verification.
- Path ownership is disjoint and no remote mutation is implied.

## Mandatory reading

- AGENTS.md, ROADMAP.md, roadmap/README.md, and roadmap/05-onboarding-care-spaces-and-children/README.md
- Exact Expo SDK 57 pages for every package/API used
- Relevant BNA component and Supabase documentation for UI or Auth work
- Existing module interfaces, fixtures, and Agent Trujillo contract named in frontmatter

## Scope

- Capture relationship/permission context with inclusive terms and no implication that the value grants backend authority.
- Define exact TypeScript contracts, closed states, errors, cancellation, cleanup, and consumers.
- Write behavior-first tests and mobile accessibility assertions.
- Verify iOS and Android development-build behavior where native or visual.

## Out of scope

- Backend implementation, direct clinical calculation, generic Supabase clinical queries, commerce, web, publication, and undeclared adjacent screens.
- Remote project/provider mutation without explicit authority.

## Allowed files

- src/app/(onboarding)/guardian-relationship.tsx
- src/screens/onboarding/GuardianRelationshipScreenScreen.tsx
- src/screens/onboarding/GuardianRelationshipScreenScreen.test.tsx

## Forbidden files and operations

- No environment values, service-role/provider secrets, direct generated-native edits, web code, or unapproved remote changes.
- No clinical/user payload in logs, analytics, filenames, screenshots, or test output.
- No undeclared path or dependency.

## Interfaces and types

- Export GuardianRelationshipScreenScreen and GuardianRelationshipScreenScreenProps from the declared feature boundary.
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

Stage only declared paths; review names, diff check, full diff, secrets, binaries, generated artifacts, and privacy output. Root commit: feat(onboarding): guardian relationship screen

## Completion checklist

- [x] Exact outcome, API, states, and non-goals are implemented.
- [x] Tests prove the applicable behavior and safety boundaries.
- [x] Android obligation passes under the authorized scope; iOS evidence is explicitly deferred.
- [x] No new web, secret, stale protected data, or undeclared path is present.
- [x] Root review records commit and module-gate evidence.

## Handoff

Stable export: GuardianRelationshipScreen; the module gate remains CR-05-23.
