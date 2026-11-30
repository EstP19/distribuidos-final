---
id: CR-05-21
title: Build the child profile edit screen
module: 05-onboarding-care-spaces-and-children
work_unit_type: screen
status: completed
execution: sequential
parallel_group: null
depends_on:
  - CR-05-20
blocks:
  - CR-05-22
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
    - src/app/(app)/children/[childId]/edit.tsx
    - src/screens/onboarding/EditChildScreenScreen.tsx
  modify: []
  delete: []
  test:
    - src/screens/onboarding/EditChildScreenScreen.test.tsx
exclusive_paths:
  - src/app/(app)/children/[childId]/edit.tsx
  - src/screens/onboarding/EditChildScreenScreen.tsx
  - src/screens/onboarding/EditChildScreenScreen.test.tsx
forbidden_paths: [.env*, ios/**, android/**, supabase/**]
commit:
  message: "feat(onboarding): edit child screen"
---

## Outcome

Build the child profile edit screen as an independently reviewable screen.

## Why this exists

Edit approved mutable fields with audit-friendly confirmation while routing sensitive corrections to backend rules.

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

- Edit approved mutable fields with audit-friendly confirmation while routing sensitive corrections to backend rules.
- Define exact TypeScript contracts, closed states, errors, cancellation, cleanup, and consumers.
- Write behavior-first tests and mobile accessibility assertions.
- Verify iOS and Android development-build behavior where native or visual.

## Out of scope

- Backend implementation, direct clinical calculation, generic Supabase clinical queries, commerce, web, publication, and undeclared adjacent screens.
- Remote project/provider mutation without explicit authority.

## Allowed files

- src/app/(app)/children/[childId]/edit.tsx
- src/screens/onboarding/EditChildScreenScreen.tsx
- src/screens/onboarding/EditChildScreenScreen.test.tsx

## Forbidden files and operations

- No environment values, service-role/provider secrets, direct generated-native edits, web code, or unapproved remote changes.
- No clinical/user payload in logs, analytics, filenames, screenshots, or test output.
- No undeclared path or dependency.

## Interfaces and types

- Export EditChildScreenScreen and EditChildScreenScreenProps from the declared feature boundary.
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

Stage only declared paths; review names, diff check, full diff, secrets, binaries, generated artifacts, and privacy output. Root commit: feat(onboarding): edit child screen

## Completion checklist

- [x] Exact outcome, API, states, and non-goals are implemented.
- [x] Tests prove success, failure, cancellation, isolation, and accessibility.
- [x] Android obligation passes under the user-authorized Android-only acceptance scope; iOS evidence remains intentionally deferred.
- [x] No web, secret, stale protected data, or undeclared path is present in the focused commit.
- [x] Root review records commit and evidence.

## Completion evidence

- Commit: `c80a224` (`feat(onboarding): edit child screen`).
- Changed paths: `src/app/(app)/children/[childId]/edit.tsx`, `src/screens/onboarding/EditChildScreenScreen.tsx`, and `src/screens/onboarding/EditChildScreenScreen.test.tsx`.
- Focused verification: 15/15 tests passed; typecheck and scoped ESLint passed.
- Module verification: 17 onboarding suites / 56 tests passed; full mobile suite 255 suites / 713 tests passed; `npx expo install --check` passed; `npx expo-doctor` 21/21 passed; native-only and thin-route scanners passed.
- Safety evidence: explicit confirmation precedes submission; payload and allergies are immutable and versioned; protected birth date/reference sex remain unchanged; foreign child scope fails closed; provider error clears pending state and supports retry; no clinical data is logged or queried directly by the route.
- Platform scope: Android development-build acceptance is the authorized scope for this continuation; iOS device evidence is intentionally deferred. `verify:scope` still reports the pre-existing tracked `.env`, which was not touched by this work.

## Handoff

Stable export: EditChildScreen; the module gate remains CR-05-23.
