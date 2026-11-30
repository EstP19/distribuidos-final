# General Mobile Work-Unit Authoring Template

This is an authoring template, not an executable leaf. A numbered leaf replaces all example metadata and expands every section with final implementation values.

```yaml
---
id: CR-EXAMPLE-GENERAL
title: Deliver one independently verifiable mobile outcome
module: example-module
work_unit_type: task
status: pending
execution: sequential
parallel_group: null
depends_on: []
blocks: []
external_dependencies: []
worker:
  model: gpt-5.6-luna
  reasoning: max
platforms: [ios, android]
ui_strategy:
  base: creciendo-ui
  native_controls: expo-ui-when-justified
  navigation: expo-router
clinical_risk: none
security_risk: low
privacy_risk: low
database_change: false
requires_clinical_approval: false
requires_design_approval: false
device_capabilities: []
offline_behavior: unsupported
touches:
  create: []
  modify: []
  delete: []
  test: []
exclusive_paths: []
forbidden_paths: [.env*, ios/**, android/**]
commit:
  message: "type(scope): deliver the named outcome"
---
```

## Outcome

State one externally observable, independently reviewable result and the exact boundary it establishes.

## Why this exists

Explain the product or architectural problem, why this unit owns it, and why combining it with neighboring work would weaken reviewability.

## User and system behavior

Describe success, loading, empty, validation, recoverable error, permanent error, cancellation, retry, background/foreground, and stale-data behavior that applies.

## Prerequisites

Name local dependency IDs, external contracts, package/schema versions, approvals, fixtures, device access, and clean-state requirements.

## Mandatory reading

List exact repository paths, exact Expo SDK 57 URLs, installed package documentation, API contracts, and approved copy artifacts.

## Scope

Enumerate every behavior and artifact owned by this unit.

## Out of scope

Name behavior owned by other leaves, backend work, publication work, and tempting adjacent changes.

## Allowed files

Repeat exact create, modify, delete, test, fixture, and documentation paths.

## Forbidden files and operations

Name forbidden paths, generated native edits, secrets, remote mutations, publication actions, and scope expansion.

## Interfaces and types

Define exact exports, function and hook signatures, props, schemas, discriminated unions, errors, event names, and downstream consumers.

## Technical design

Specify data flow, ownership, cancellation, retry, lifecycle, libraries, platform adapters, limits, and why each dependency is necessary.

## Device data and Storage contract

Define persisted keys, encryption mechanism, retention, cleanup, migrations, cache authority, offline behavior, and sensitive-data exclusions, or explain why no device data is touched.

## Authorization and isolation

Define guardian, care-space, child, conversation, entitlement, and session scope; cancellation during scope changes; revocation; and safe denial behavior.

## Clinical safety rules

List inherited and unit-specific clinical boundaries, approved copy requirements, and fail-closed behavior, or explain the non-clinical boundary.

## Platform and accessibility contract

Describe iOS and Android variants, Dynamic Type/font scaling, VoiceOver/TalkBack semantics, focus order, contrast, motion, touch targets, keyboard, safe areas, and orientation assumptions.

## Failure modes

Classify validation, authorization, privacy, dependency, compatibility, connectivity, cancellation, stale-state, and native-permission failures with exact safe outcomes.

## Implementation sequence

Provide test-first actions, exact commands, expected initial failure, minimal implementation stages, refactor boundary, and broad verification.

## Unit and integration tests

Name test files, cases, inputs, interactions, assertions, fakes, platform variants, and expected pass counts.

## Adversarial and platform cases

Name rapid taps, double submit, stale route, child switch, logout, background/foreground, large text, RTL where applicable, denied permission, malformed backend data, and platform divergence cases.

## Manual verification

Provide exact commands, device/simulator prerequisites, navigation steps, accessibility settings, and observable expected results for iOS and Android.

## Completion evidence

List required commands, exit codes, test counts, build/device identifiers, screenshots when useful, accessibility evidence, approved exceptions, and diff checks.

## Commit protocol

Name exact staging boundaries, `git diff --cached --check`, secret/generated-artifact checks, and the exact commit subject.

## Completion checklist

Use binary criteria that independently prove the outcome and both platform obligations.

## Handoff

Name newly unblocked IDs, stable interfaces, consumed external contracts, residual risks, and follow-up ownership.
