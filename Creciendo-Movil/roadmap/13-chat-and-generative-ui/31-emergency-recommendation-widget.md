---
id: CR-13-31
title: Build the emergency_recommendation widget
module: 13-chat-and-generative-ui
work_unit_type: generative-widget
status: pending
execution: sequential
parallel_group: null
depends_on:
  - CR-13-30
blocks:
  - CR-13-32
external_dependencies: []
worker: { model: gpt-5.6-luna, reasoning: max }
platforms: [ios, android]
ui_strategy: { base: creciendo-ui, native_controls: expo-ui-when-superior, navigation: expo-router }
clinical_risk: critical
security_risk: critical
privacy_risk: critical
database_change: false
requires_clinical_approval: true
requires_design_approval: true
device_capabilities: []
offline_behavior: unsupported
touches:
  create:
    - src/modules/chat/widgets/EmergencyRecommendationWidget.tsx
  modify:
    - src/modules/chat/widgets/registry.ts
  delete: []
  test:
    - src/modules/chat/widgets/EmergencyRecommendationWidget.test.tsx
exclusive_paths:
  - src/modules/chat/widgets/EmergencyRecommendationWidget.tsx
  - src/modules/chat/widgets/registry.ts
  - src/modules/chat/widgets/EmergencyRecommendationWidget.test.tsx
forbidden_paths: [.env*, ios/**, android/**, supabase/**, agent/**]
commit:
  message: "feat(chat): emergency recommendation widget"
---

## Outcome

Build the emergency_recommendation widget as an independently verifiable, mobile-native generative-widget.

## Why this exists

Render only approved go-to-emergency-department copy with no button, link, phone, map, notification, alarm, booking, or treatment.

## User and system behavior

Define success, loading, empty, partial/streaming, pending, cancellation, retry, stale, offline, unauthorized, revoked, incompatible, and permanent failure states that apply. Preserve free/core access, active guardian/child/session scope, and safe fallback.

## Prerequisites

- CR-13-03 completed with evidence.
- CR-13-04 completed with evidence.
- CR-13-05 completed with evidence.
- CR-13-06 completed with evidence.
- CR-13-07 completed with evidence.
- CR-13-08 completed with evidence.
- CR-13-09 completed with evidence.
- CR-13-10 completed with evidence.
- CR-13-11 completed with evidence.
- CR-13-12 completed with evidence.
- CR-13-30 completed with evidence.
- External contracts, fixtures, provider configuration, clinical approvals, and platform access named by the module are available before their live gates.
- Remote billing, store, EAS, Supabase, or backend mutation requires explicit user authority.

## Mandatory reading

- AGENTS.md, ROADMAP.md, roadmap/README.md, and roadmap/13-chat-and-generative-ui/README.md
- Matching Agent Trujillo schemas/evals/evidence and exact Expo 57/native-library docs
- Relevant BNA component/widget source, approved clinical/commercial copy, asset license, privacy, and security contracts
- Existing Auth, active-child, transport, document, and feature interfaces consumed by this leaf

## Scope

- Render only approved go-to-emergency-department copy with no button, link, phone, map, notification, alarm, booking, or treatment.
- Define closed TypeScript states, trust-boundary validation, cancellation, idempotency, cleanup, privacy, and consumers.
- Add positive, negative, adversarial, isolation, accessibility, and both-platform tests.
- Keep every external side effect backend-authorized and replay-safe.

## Out of scope

Backend implementation, clinical calculation, arbitrary remote UI/code, generic Supabase clinical access, web, store publication/submission, operational administration, and undeclared adjacent behavior.

## Allowed files

- src/modules/chat/widgets/EmergencyRecommendationWidget.tsx
- src/modules/chat/widgets/registry.ts
- src/modules/chat/widgets/EmergencyRecommendationWidget.test.tsx

## Forbidden files and operations

No secret/environment output, provider credential, generated native edit, PHI in logs/evidence, remote mutation without authority, unknown-license asset, dynamic JSX/HTML/JavaScript from servers, or undeclared path.

## Interfaces and types

Export EmergencyRecommendationWidgetWidget, schema, and props from the feature boundary. External JSON/events/receipts are runtime validated and versioned. Screens/widgets consume deep interfaces, never raw provider/database clients.

## Technical design

Use thin routes, pure reducers/adapters, immutable scope, explicit sequence/version, bounded buffers/cache, cancellation, idempotency, and exhaustive states. Adopt BNA/Expo native UI behind Creciendo APIs. Unknown or incompatible input fails to text-only/unavailable UI without side effects.

## Device data and Storage contract

No new authoritative clinical or entitlement truth is stored locally. Drafts, message cache, pending operations, temp files, and entitlement cache are bounded, encrypted/protected as required, scope/version tagged, visibly stale/pending, and cleared on expiry, logout, revocation, or child switch.

## Authorization and isolation

Auth identity, care space, child context, conversation ownership, document ownership, and entitlement are separate checks. Local routes, cache, widgets, receipts, and flags never grant authority. Late foreign-scope work is cancelled and discarded without existence leaks.

## Clinical safety rules

The client never calculates clinical output or turns model/OCR text into facts. Diagnostic/prescriptive requests abstain. Emergency output contains only approved emergency-department wording with no action or side effect. Commerce never implies Premium is medically safer or pressures purchase during concern.

## Platform and accessibility contract

VoiceOver/TalkBack roles, live regions, focus, units/status/source, Dynamic Type, contrast, reduced motion, 44-point targets, keyboard/safe areas, Android back, and iOS dismiss are verified. Streaming announcements are bounded; paywalls and emergency content remain understandable without color or motion.

## Failure modes

Malformed/unknown version, sequence gap, duplicate/replay, stale scope, provider unavailable, rate limit, network loss, backgrounding, denied permission, receipt mismatch, refund/revocation, missing clinical package, and cleanup failure all fail closed without duplicate effect, unlocked access, invented output, or stale data.

## Implementation sequence

1. Verify contracts, approvals, fixtures, authority, dependencies, and path claim.
2. Write failing behavior, negative, isolation, adversarial, and accessibility tests.
3. Implement schemas and pure state transitions before UI or side effects.
4. Add the smallest native integration with cancellation and idempotency.
5. Run focused/module tests and shared backend/eval fixtures.
6. Run npm verify, privacy/security scans, Expo checks, and iOS/Android scenarios.
7. Self-review and submit evidence to the root agent without committing.

## Unit and integration tests

Cover every state/version/event, malformed input, duplicate action, cancellation, reconnect/background, scope change, logout/revocation, privacy redaction, accessibility semantics, and platform branch. Live providers are replaced by deterministic fixtures until an authorized gate.

## Adversarial and platform cases

Forged IDs/events/widgets/receipts, prompt injection, remote HTML/code, sequence replay, rapid sibling switch, delayed event, clock rollback, offline stale cache, maximum text, screen reader, reduced motion, and native cancellation cannot leak, unlock, duplicate, or change clinical meaning.

## Manual verification

Use non-production accounts/fixtures in iOS and Android development builds. Exercise every state and adversarial transition, inspect accessibility trees and privacy-safe logs, verify exact app commit and external artifact versions, and never substitute web evidence.

## Completion evidence

Record contract/schema/eval/copy versions and checksums, commands/exit codes/counts, isolation/security/clinical negatives, accessibility and performance results, provider fixture or authorized sandbox, platform build/app commit, asset licenses, staged diff/secret scan, and focused commit.

## Commit protocol

Stage only declared paths; review staged names, diff check, schemas, copy, fixtures, secrets, receipts/tokens, binaries, generated artifacts, and privacy output. Root commit: feat(chat): emergency recommendation widget

## Completion checklist

- [ ] Closed states and safe fallbacks are implemented.
- [ ] Negative, replay, isolation, privacy, and accessibility tests pass.
- [ ] External authority is enforced; local data never unlocks or authorizes.
- [ ] iOS and Android evidence passes or the leaf remains blocked.
- [ ] No web, secret, PHI log, unknown asset, or undeclared change exists.
- [ ] Root records commit and evidence.

## Handoff

Stable export: EmergencyRecommendationWidget; final completion remains gated by CR-13-36.
