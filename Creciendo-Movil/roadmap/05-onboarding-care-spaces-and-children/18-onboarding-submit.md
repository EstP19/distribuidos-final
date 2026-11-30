---
id: CR-05-18
title: Implement idempotent onboarding submission
module: 05-onboarding-care-spaces-and-children
work_unit_type: transport-contract
status: completed
execution: sequential
parallel_group: null
depends_on:
  - CR-05-17
blocks:
  - CR-05-19
external_dependencies:
  - AT-11-19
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
    - src/modules/onboarding/onboarding-submit.ts
    - src/modules/onboarding/onboarding-client.ts
  modify:
    - src/app/(onboarding)/review.tsx
    - src/app/(onboarding)/birth-date.tsx
    - src/app/(onboarding)/country-of-care.tsx
    - src/app/(onboarding)/timezone.tsx
    - src/app/(onboarding)/prematurity.tsx
    - src/modules/platform/supabase-client.ts
    - src/screens/onboarding/BirthDateScreenScreen.tsx
    - src/screens/onboarding/PrematurityQuestionScreenScreen.tsx
    - package.json
    - package-lock.json
    - app.json
  delete: []
  test:
    - src/modules/onboarding/onboarding-submit.test.ts
    - src/modules/onboarding/onboarding-client.test.ts
    - src/modules/onboarding/review-route.test.ts
    - src/modules/onboarding/country-route.test.ts
    - src/modules/platform/supabase-client.test.ts
    - src/screens/onboarding/BirthDateScreenScreen.test.tsx
    - src/screens/onboarding/PrematurityQuestionScreenScreen.test.tsx
exclusive_paths:
  - src/modules/onboarding/onboarding-submit.ts
  - src/modules/onboarding/onboarding-submit.test.ts
  - src/modules/onboarding/onboarding-client.ts
  - src/modules/onboarding/onboarding-client.test.ts
  - src/app/(onboarding)/review.tsx
  - src/app/(onboarding)/review.test.ts
  - src/app/(onboarding)/birth-date.tsx
  - src/app/(onboarding)/country-of-care.tsx
  - src/modules/onboarding/country-route.test.ts
  - src/app/(onboarding)/timezone.tsx
  - src/app/(onboarding)/prematurity.tsx
  - src/modules/platform/supabase-client.ts
  - src/modules/platform/supabase-client.test.ts
  - src/screens/onboarding/BirthDateScreenScreen.tsx
  - src/screens/onboarding/BirthDateScreenScreen.test.tsx
  - src/screens/onboarding/PrematurityQuestionScreenScreen.tsx
  - src/screens/onboarding/PrematurityQuestionScreenScreen.test.tsx
  - package.json
  - package-lock.json
  - app.json
forbidden_paths: [.env*, ios/**, android/**, supabase/**]
commit:
  message: "feat(onboarding): onboarding submit"
---

## Outcome

Implement idempotent onboarding submission as an independently reviewable transport-contract.

## Why this exists

Map confirmed draft to backend commands, handle partial failure/conflict, never duplicate child, and retain safe recovery state.

## User and system behavior

The unit defines success, initial/loading, empty, validation, pending, cancellation, retry, stale, offline, unauthorized, revoked, and permanent failure states that apply. Screen work uses explicit native navigation and never renders data from an old guardian or child scope.

## Prerequisites

- CR-05-17 completed with evidence.
- Agent Trujillo `AT-11-19` is implemented and committed, with the versioned onboarding contract available through fixtures before live verification.
- Path ownership is disjoint and no remote mutation is implied.

## Mandatory reading

- AGENTS.md, ROADMAP.md, roadmap/README.md, and roadmap/05-onboarding-care-spaces-and-children/README.md
- Exact Expo SDK 57 pages for every package/API used
- Relevant BNA component and Supabase documentation for UI or Auth work
- Existing module interfaces, fixtures, and Agent Trujillo contract named in frontmatter

## Scope

- Map confirmed draft to backend commands, handle partial failure/conflict, never duplicate child, and retain safe recovery state.
- Define exact TypeScript contracts, closed states, errors, cancellation, cleanup, and consumers.
- Write behavior-first tests and mobile accessibility assertions.
- Verify iOS and Android development-build behavior where native or visual.
- Use the Expo-compatible native date/time picker for birth date and time, inherit the care-space timezone as a read-only value, and remove duplicate timezone/allergy capture from the onboarding path.
- Re-read the persisted draft at confirmation and show only safe diagnostic code/reference data when the backend rejects the command.

## Out of scope

- Backend implementation, direct clinical calculation, generic Supabase clinical queries, commerce, web, publication, and undeclared adjacent screens.
- Remote project/provider mutation without explicit authority.

The backend implementation is external evidence only; this leaf does not own Agent Trujillo, Supabase schema, or production state.

## Allowed files

- src/modules/onboarding/onboarding-submit.ts
- src/modules/onboarding/onboarding-submit.test.ts
- src/modules/onboarding/onboarding-client.ts
- src/modules/onboarding/onboarding-client.test.ts
- src/modules/onboarding/review-route.test.ts
- src/modules/platform/supabase-client.ts
- src/modules/platform/supabase-client.test.ts
- src/app/(onboarding)/review.tsx
- src/modules/onboarding/review-route.test.ts
- src/app/(onboarding)/birth-date.tsx
- src/app/(onboarding)/country-of-care.tsx
- src/modules/onboarding/country-route.test.ts
- src/app/(onboarding)/timezone.tsx
- src/app/(onboarding)/prematurity.tsx
- src/screens/onboarding/BirthDateScreenScreen.tsx
- src/screens/onboarding/BirthDateScreenScreen.test.tsx
- src/screens/onboarding/CountryOfCareScreenScreen.tsx
- src/screens/onboarding/CountryOfCareScreenScreen.test.tsx
- src/screens/onboarding/PrematurityQuestionScreenScreen.tsx
- src/screens/onboarding/PrematurityQuestionScreenScreen.test.tsx
- package.json
- package-lock.json
- app.json

## Forbidden files and operations

- No environment values, service-role/provider secrets, direct generated-native edits, web code, or unapproved remote changes.
- No clinical/user payload in logs, analytics, filenames, screenshots, or test output.
- No undeclared path or dependency.

## Interfaces and types

- Export OnboardingSubmit service/types from the declared feature boundary.
- Inputs and results are immutable, versioned at trust boundaries, and use discriminated unions for non-success states.
- Screens consume module interfaces; they do not call Supabase Database or raw fetch directly.

## Technical design

- Keep route files thin; locate behavior in the module/screen files declared above.
- Validate untrusted storage, deep-link, network, and native results before state changes.
- Make cancellation and scope changes first-class; reject late results.
- Use BNA open code and Expo native APIs only after exact version/dependency review.
- Prefer the smallest deep module interface and deterministic pure transformations.

## Device data and Storage contract

No clinical row is written directly from the device. The client keeps only the existing onboarding draft and a bounded, intent-stable idempotency key for retry; returned IDs are accepted only after strict response validation.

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

Changed paths, commands, exit codes, test counts, `AT-11-19` commit/fixture version, accessibility results, Android development-build evidence, cleanup proof, staged diff/secret scan, and focused commits are recorded. iOS acceptance is explicitly deferred under the current user-authorized scope; no production or hosted Supabase mutation was required.

## Commit protocol

Stage only declared paths; review names, diff check, full diff, secrets, binaries, generated artifacts, and privacy output. Root commit: feat(onboarding): onboarding submit

## Completion checklist

- [x] Exact outcome, API, states, and non-goals are implemented.
- [x] Tests prove success, failure, cancellation, isolation, and accessibility.
- [x] Android development-build acceptance passes; iOS evidence is deferred by explicit user scope and is not claimed as complete.
- [x] No web, secret, stale protected data, or undeclared path is present.
- [x] Root review records commits and evidence.

## Handoff

Stable export: OnboardingSubmit; the module gate remains CR-05-23.

## Root-authorized amendment — 2026-08-29

The root agent expanded this leaf's owned paths to correct the confirmed onboarding persistence defect and its user-visible timezone behavior. The auth profile bootstrap must not set `onboarding_completed_at` before the trusted onboarding RPC succeeds. When a birth time is supplied without a distinct birth timezone, the mobile flow inherits the selected care timezone, displays it in the birth-date field, and persists the resolved value in the confirmed request. No remote data repair or schema mutation is included in this amendment.

## Root-authorized amendment — 2026-08-29 — native controls and duplicate-step correction

The root agent expanded this leaf to replace free-text birth date/time entry with the Expo-compatible native date/time picker, keep the birth timezone inherited from care context and read-only, remove the duplicate timezone navigation and allergy input, refresh the review screen from the current draft before display and submission, and expose only a safe backend code/request reference in the failure alert. No clinical payload, token, child identifier, or name is logged or displayed as diagnostics.

## Root verification — 2026-08-29

CR-05-18 is closed under the explicitly user-authorized Android development-build acceptance scope. The mobile client targets Agent Trujillo `AT-11-19` (`1bd86c1`), and the local EVE compatibility correction is recorded in backend commit `22f2da4`. Local-only Postgres consent fixtures were loaded without mutating hosted or production state. Direct local Agent HTTP verification returned `201 created` for the first request and `200` for the replay with the same idempotency key, resource version, and child; the database contained one care space, one child, one consent record, and zero missing extended child fields. The real Android flow completed onboarding, displayed `¡Perfil creado con éxito!`, reached the dashboard, and showed the created child as the active profile rather than `Sin selección`. Mobile verification passed with 255/255 Jest suites and 690/690 tests, typecheck, lint with zero errors, native-only scan, route scan, and scope scan. iOS device evidence remains intentionally deferred by user scope.
