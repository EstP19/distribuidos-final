---
id: CR-02-24
title: Establish the accessible chart foundation
module: 02-design-system-and-native-navigation
work_unit_type: task
status: pending
execution: sequential
parallel_group: null
depends_on:
  - CR-02-23
blocks:
  - CR-02-25
external_dependencies: []
worker:
  model: gpt-5.6-luna
  reasoning: max
platforms: [ios, android]
ui_strategy:
  base: bna-ui-open-code
  native_controls: expo-ui-when-superior
  navigation: expo-router
clinical_risk: medium
security_risk: low
privacy_risk: low
database_change: false
requires_clinical_approval: false
requires_design_approval: true
device_capabilities: []
offline_behavior: unsupported
touches:
  create:
    - src/ui/chart-foundation.tsx
  modify:
    - src/ui/index.ts
  delete: []
  test:
    - src/ui/chart-foundation.test.tsx
exclusive_paths:
  - src/ui/chart-foundation.tsx
  - src/ui/index.ts
  - src/ui/chart-foundation.test.tsx
forbidden_paths:
  - .env*
  - ios/**
  - android/**
  - src/modules/**
  - supabase/**
commit:
  message: "feat(ui): chart foundation"
---

## Outcome

Establish the accessible chart foundation as one Creciendo-owned, independently testable native contract.

## Why this exists

Evaluate BNA chart-container and line-chart, define series/axis contracts, textual summaries, touch exploration, large text, reduced motion, and clinical non-diagnostic styling.

## User and system behavior

The result exposes explicit normal, pressed/focused, disabled, loading, error, large-text, dark-theme, high-contrast, and reduced-motion behavior where applicable. iOS and Android may render differently but preserve the same meaning and action outcome.

## Prerequisites

- CR-02-03 is completed with evidence.
- CR-02-04 is completed with evidence.
- The BNA registry entry and transitive dependencies are readable before adopting source.
- Claimed paths are disjoint from active work.

## Mandatory reading

- AGENTS.md, ROADMAP.md, roadmap/README.md, and this module README
- https://ui.ahmedbna.com/docs, /docs/cli, /docs/theming, and /docs/agents
- The exact BNA page and npx bna-ui info output for chart-foundation
- https://docs.expo.dev/versions/v57.0.0/ and exact Expo UI/Router/asset/font pages used
- Existing src/ui contracts and tests

## Scope

- Evaluate BNA chart-container and line-chart, define series/axis contracts, textual summaries, touch exploration, large text, reduced motion, and clinical non-diagnostic styling.
- Run BNA info and add dry-run before source adoption; record copied files and dependencies.
- Adapt names, theme roles, imports, and APIs to the Creciendo boundary.
- Verify both native platforms and accessibility settings.
- Keep public exports narrow and documented.

## Out of scope

- Product screens except the declared dev catalog; Supabase behavior; backend access; clinical calculation; commerce; web; publication.
- Unreviewed BNA components, bulk scaffold commands, and overwrite of customized source.
- Hard-coded product copy or asset with missing provenance.

## Allowed files

- src/ui/chart-foundation.tsx
- src/ui/index.ts
- src/ui/chart-foundation.test.tsx

## Forbidden files and operations

- Do not run bna-ui init or bna-ui supabase in this existing repository.
- Do not use className, DOM, CSS, Tailwind, Radix, web fallbacks, or web export.
- Do not mutate remote registries, accounts, licenses, or production services.
- Do not touch undeclared paths or generated native projects.

## Interfaces and types

- Export ChartFoundation and ChartFoundationProps from the exact owned path.
- Public props use React Native types, semantic theme roles, testable accessibility labels, and no BNA-internal path.
- The barrel export is added only after focused tests pass.
- Native differences stay behind the same Creciendo interface unless the leaf explicitly exports platform variants.

## Technical design

- Inspect BNA source rather than treating it as an opaque npm component.
- Adopt the smallest dependency chain; justify every third-party native dependency.
- Prefer StyleSheet and semantic theme hooks; avoid hard-coded visual values in screens.
- Use @expo/ui only when the exact Expo 57 control improves native behavior and has a tested fallback.
- Preserve React Compiler and New Architecture compatibility.

## Device data and Storage contract

This leaf persists no guardian or clinical data. Theme preference or asset caching is introduced only by its explicit owning leaf and must use non-sensitive namespaced storage.

## Authorization and isolation

UI does not authorize access. Protected navigation controls rendering only; later Supabase RLS and Agent Trujillo checks remain authoritative.

## Clinical safety rules

The surface distinguishes information, preventive attention, professional review, and emergency without diagnosis; color is never the only signal and backend classifications are never recalculated.

## Platform and accessibility contract

- Verify VoiceOver and TalkBack role, name, value, state, hint, focus order, and announcements.
- Support accessibility font sizes, text wrapping, 44-point targets, contrast, reduced motion, keyboard navigation, safe areas, RTL-safe layout where relevant, and Android back/iOS dismiss conventions.
- Record intentional platform divergence with screenshots and accessibility-tree evidence from development builds.

## Failure modes

- BNA registry unavailable: use cached info only if version/source checksum is recorded; otherwise block.
- Incompatible dependency or native API: reject the adoption and document the simplest compatible alternative.
- Missing asset license or attribution: reject the asset.
- Unknown theme role, clipped text, inaccessible state, or platform crash: fail tests and keep the leaf incomplete.
- UI catalog or gate discovers regression: return the owning primitive leaf to in_progress.

## Implementation sequence

1. Claim paths and run the focused test to establish the missing behavior.
2. Inspect BNA docs, info JSON, source, dependencies, license, and dry-run output.
3. Write behavior and accessibility tests for iOS and Android variants.
4. Adopt or implement the smallest Creciendo-owned source and semantic theme mapping.
5. Run focused tests, typecheck, lint, native-only, and route checks.
6. Verify in the native UI catalog with large text, dark mode, contrast, and reduced motion.
7. Report the source decision, changed files, commands, and residual concerns for root review.

## Unit and integration tests

- The declared test file covers every public variant, state, callback, ref, accessibility property, and platform branch.
- Interaction tests reject double activation, disabled activation, stale focus, and unhandled console output.
- Visual snapshots may supplement but never replace semantic assertions.
- The module gate reruns all src/ui and navigation tests.

## Adversarial and platform cases

- Maximum font scale, long Spanish and English strings, emoji, missing icon/asset, rapid tap, interrupted animation, screen rotation, keyboard open, dark/high-contrast mode, and reduced motion.
- VoiceOver and TalkBack traverse content in product order.
- iOS and Android failures are independent; one passing platform cannot waive the other.

## Manual verification

- Run npx bna-ui info chart-foundation --json and the matching add dry-run when a registry component exists.
- Open the development-only UI catalog on iOS and Android.
- Exercise all states with screen reader, large text, dark theme, high contrast, and reduced motion.
- Record visual evidence only after semantic behavior passes.

## Completion evidence

- Exact BNA source/version/checksum or implementation rationale.
- Dependency, license, asset provenance, and compatibility evidence.
- Focused test counts plus typecheck, lint, architecture, Expo check, and Doctor results when dependencies change.
- iOS and Android catalog evidence with no secret, personal identifier, or user data.
- Changed paths match frontmatter and the root records the focused commit.

## Commit protocol

Stage only allowed paths; review staged names, diff check, full source, dependencies, licenses, secrets, binaries, and generated artifacts. Root commit: feat(ui): chart foundation

## Completion checklist

- [ ] Public API and ownership are explicit.
- [ ] BNA adoption or rejection is documented.
- [ ] All states and accessibility semantics are tested.
- [ ] iOS and Android development-build behavior passes.
- [ ] No web surface, unknown-license asset, or undeclared dependency is introduced.
- [ ] Root review records commit and evidence.

## Handoff

Blocks remain as declared in frontmatter; stable API is ChartFoundation.
