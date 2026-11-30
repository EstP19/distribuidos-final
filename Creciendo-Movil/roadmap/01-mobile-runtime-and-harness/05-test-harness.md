---
id: CR-01-05
title: Add deterministic Expo and React Native testing
module: 01-mobile-runtime-and-harness
work_unit_type: task
status: pending
execution: sequential
parallel_group: null
depends_on:
  - CR-01-04
blocks:
  - CR-01-06
external_dependencies: []
worker:
  model: gpt-5.6-luna
  reasoning: max
platforms: [ios, android]
ui_strategy:
  base: react-native-foundation
  native_controls: expo-sdk-57
  navigation: expo-router
clinical_risk: none
security_risk: medium
privacy_risk: low
database_change: false
requires_clinical_approval: false
requires_design_approval: false
device_capabilities: []
offline_behavior: unsupported
touches:
  create:
    - jest.config.js
    - test/setup.ts
    - test/render.tsx
    - test/fakes/platform.ts
    - test/fakes/clock.ts
  modify:
    - package.json
    - package-lock.json
    - tsconfig.json
    - src/screens/home/HomeScreen.test.tsx
  delete: []
  test:
    - src/screens/home/HomeScreen.test.tsx
    - test/render.test.tsx
exclusive_paths:
  - jest.config.js
  - test/setup.ts
  - test/render.tsx
  - test/fakes/platform.ts
  - test/fakes/clock.ts
  - package.json
  - package-lock.json
  - tsconfig.json
  - src/screens/home/HomeScreen.test.tsx
  - src/screens/home/HomeScreen.test.tsx
  - test/render.test.tsx
forbidden_paths:
  - .env*
  - node_modules/**
  - .expo/**
  - ios/**
  - android/**
  - build/**
  - dist/**
commit:
  message: "chore(foundation): test harness"
---

## Outcome

Jest Expo and React Native Testing Library run deterministic unit and component tests with shared rendering, fixed time, platform controls, and strict console handling.

## Why this exists

This unit establishes one load-bearing part of the native foundation before product modules depend on it. Keeping it separate makes dependency, platform, and architecture failures independently reviewable.

## User and system behavior

No clinical feature is introduced. Developers receive deterministic success or actionable failure. The installed application continues to show only the minimal foundation screen, and incompatibility fails closed with the responsible command, file, or platform.

## Prerequisites

- CR-01-04 completed with commit evidence.
- Claimed paths are disjoint from active work.
- No production, billing, signing, store, or Supabase mutation is authorized.

## Mandatory reading

- AGENTS.md
- ROADMAP.md
- roadmap/README.md
- roadmap/01-mobile-runtime-and-harness/README.md
- https://docs.expo.dev/versions/v57.0.0/
- package.json, package-lock.json, app.json, and tsconfig.json
- Exact Expo 57 pages named by the package or API changed in this leaf

## Scope

- install Expo-compatible testing packages
- configure aliases and native matchers
- create a provider-free base render
- create fake clock and platform helpers
- fail on unhandled console errors and warnings

## Out of scope

- BNA visual adoption, Supabase Auth behavior, backend transport, clinical features, commerce, publication, and deployment.
- Silent SDK upgrades, broad dependency refresh, or unrelated cleanup.
- Any path not declared in frontmatter.

## Allowed files

- jest.config.js
- test/setup.ts
- test/render.tsx
- test/fakes/platform.ts
- test/fakes/clock.ts
- package.json
- package-lock.json
- tsconfig.json
- src/screens/home/HomeScreen.test.tsx
- src/screens/home/HomeScreen.test.tsx
- test/render.test.tsx

## Forbidden files and operations

- Never read, print, create, or modify environment values, credentials, signing keys, EAS/Apple/Google state, or Supabase projects.
- Never commit generated native projects, Expo cache, build output, coverage, or machine paths.
- Never use web export or Expo Go as acceptance evidence.
- Stop and amend the leaf before touching an undeclared path.

## Interfaces and types

- renderMobile(ui, options): RenderResult; setTestPlatform(platform): restore; installFixedClock(iso): restore

## Technical design

- Use npx expo install for Expo-managed versions.
- Do not create production providers before their modules own them.
- Behavior assertions are required; snapshots alone never close a leaf.

## Device data and Storage contract

This unit stores no guardian, child, clinical, session, or document data. Generated cache or build material is non-authoritative, excluded from Git, and absent from the staged change.

## Authorization and isolation

Authentication is not implemented here. The unit runs without a Supabase session and creates no placeholder authorization shortcut.

## Clinical safety rules

This foundation unit introduces no clinical copy, calculations, diagnoses, medication advice, or production synthetic child data.

## Platform and accessibility contract

iOS and Android remain explicit targets. Foundation UI uses React Native semantics, system font scaling, accessible labels, and safe areas. Platform completion needs development-build evidence; browser output is irrelevant.

## Failure modes

- Missing or incompatible package: stop with installed and expected versions.
- Unavailable target host/device: mark the platform gate blocked; never substitute web.
- Forbidden or generated path: remove it from the change set and rerun verification.
- Unexpected diagnostic: record it and return to the owning leaf rather than suppress it.
- Command interruption: preserve the exit code, restore a clean state, and rerun from the last deterministic boundary.

## Implementation sequence

1. Verify prerequisites, clean state, dependencies, and the exclusive path claim.
2. Run the narrowest existing check that demonstrates the missing outcome and preserve its failure or baseline output.
3. Add the declared test or verification artifact before changing behavior or configuration.
4. Implement only the scoped result with exact Expo 57 APIs and compatible packages.
5. Run focused tests and fix implementation without weakening assertions.
6. Run typecheck, lint, tests, architecture checks, Expo dependency check, and Expo Doctor as applicable.
7. Self-review both platform obligations and report evidence to the root agent without committing.

## Unit and integration tests

- shared render supports role and label queries
- clock and platform helpers restore state
- HomeScreen passes iOS and Android variants
- tests use no network or env values

## Adversarial and platform cases

- Cover stale lockfile, repeated command, clean install, unexpected web surface, forbidden generated path, missing identity/config, and interrupted lifecycle where applicable.
- Tests use no live network or secret except an explicitly authorized native build environment.
- iOS and Android differences are recorded rather than normalized through a browser abstraction.

## Manual verification

- Execute every focused command named in Scope and Tests on the final diff.
- Inspect redacted public app config after app-config changes.
- Search for forbidden web, secret, generated, and machine-specific paths.
- For native gates, follow the exact smoke matrix in the module README and record the tested app commit.

## Completion evidence

- Changed paths exactly match frontmatter.
- Commands, exit codes, and test counts come from the final diff.
- Git diff check and applicable aggregate verification exit zero.
- Dependency/native changes include Expo install check, Expo Doctor, and redacted public config evidence.
- Platform gates record OS, device/simulator class, app commit, build command, scenarios, and cleanup without personal identifiers.

## Commit protocol

Stage only allowed files. Review staged names, staged diff check, the full diff, secret patterns, binaries, and generated paths. The root agent commits with: chore(foundation): test harness

## Completion checklist

- [ ] The outcome is independently observable.
- [ ] Every scoped item is complete and every non-goal is preserved.
- [ ] Focused and broad verification pass on the final diff.
- [ ] No web runtime, secret, generated native project, artifact, or unrelated path is staged.
- [ ] Both platform obligations are proven or the leaf remains blocked.
- [ ] Root review records the focused commit and evidence.

## Handoff

Unblocks CR-01-06 with deterministic tests.
