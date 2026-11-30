# Creciendo Atomic Roadmap Guide

This directory converts the product roadmap into executable, independently reviewable mobile work units. It borrows Agent Trujillo's operating mechanics but contains only Creciendo outcomes.

## Directory contract

Every numbered directory contains a module `README.md` with entry and exit gates, dependency graph, approved parallel groups, work-unit index, verification, and handoff; plus numbered atomic leaves. Roadmap directories never contain implementation source, secrets, or generated build artifacts.

## Atomicity rule

A leaf is atomic when a fresh reviewer can accept or reject its outcome independently and it owns one coherent test cycle and focused commit.

- One route-backed screen normally has one screen leaf.
- A multi-screen state machine is a separate flow leaf.
- Providers, transport, persistence, permissions, isolation, and shared state are separate leaves when independently reviewable.
- A visual component earns a leaf when it has a public API, meaningful variants, native divergence, or substantial accessibility behavior.
- Backend behavior is never reimplemented in a mobile leaf.

## Authoritative frontmatter

```yaml
---
id: CR-05-06
title: Build the child prematurity screen
module: 05-onboarding-care-spaces-and-children
work_unit_type: screen
status: pending
execution: sequential
parallel_group: null
depends_on:
  - CR-05-01
blocks:
  - CR-05-07
external_dependencies:
  - repository: agent-trujillo
    work_unit: AT-02-13
    required_status: completed
worker:
  model: gpt-5.6-luna
  reasoning: max
platforms: [ios, android]
ui_strategy:
  base: bna-ui
  native_controls: expo-ui
  navigation: expo-router
clinical_risk: medium
security_risk: high
privacy_risk: high
database_change: false
requires_clinical_approval: false
requires_design_approval: true
device_capabilities: []
offline_behavior: local_draft
touches:
  create: []
  modify: []
  delete: []
  test: []
exclusive_paths: []
forbidden_paths: [.env*, ios/**, android/**]
commit:
  message: "feat(onboarding): add prematurity step"
---
```

## Field rules

| Field | Rule |
|---|---|
| `id` | Unique `CR-<two-digit-module>-<two-digit-leaf>` identifier |
| `module` | Exact numbered directory slug |
| `work_unit_type` | `task`, `screen`, `flow`, `native-capability`, `transport-contract`, `local-storage-change`, `clinical-surface`, `generative-widget`, or `release-gate` |
| `status` | `pending`, `ready`, `in_progress`, `review`, `blocked`, or `completed` |
| `execution` | `sequential` or `parallel` |
| `parallel_group` | `null` or an approved stable group slug |
| `depends_on` | Local `CR-*` IDs only |
| `blocks` | Local IDs gated by this leaf |
| `external_dependencies` | Cross-repository contracts, normally `agent-trujillo` `AT-*` leaves |
| `worker` | `gpt-5.6-luna` with reasoning `max` |
| `platforms` | Normally both platforms; a single platform needs an explicit rationale |
| risk fields | `none`, `low`, `medium`, `high`, or `critical` |
| `database_change` | On-device schema only; never Supabase DDL |
| `device_capabilities` | Exact capability slugs such as `camera`, `notifications`, or `sharing` |
| `offline_behavior` | `unsupported`, `read_cached`, `local_draft`, or `queued_idempotent_write` |
| `touches` | Exact create, modify, delete, and test paths |
| `exclusive_paths` | Complete collision-detection ownership |
| `forbidden_paths` | Explicit path and operation boundaries |
| `commit.message` | Exact focused implementation commit subject |

## Required leaf sections

Every leaf contains these headings in this exact order:

1. `Outcome`
2. `Why this exists`
3. `User and system behavior`
4. `Prerequisites`
5. `Mandatory reading`
6. `Scope`
7. `Out of scope`
8. `Allowed files`
9. `Forbidden files and operations`
10. `Interfaces and types`
11. `Technical design`
12. `Device data and Storage contract`
13. `Authorization and isolation`
14. `Clinical safety rules`
15. `Platform and accessibility contract`
16. `Failure modes`
17. `Implementation sequence`
18. `Unit and integration tests`
19. `Adversarial and platform cases`
20. `Manual verification`
21. `Completion evidence`
22. `Commit protocol`
23. `Completion checklist`
24. `Handoff`

An inapplicable section stays present, explains why, and names the boundary that keeps it inapplicable.

## Status and selection

The root agent owns status. A failed review returns a leaf to `in_progress`; completed leaves change only through an amendment.

```text
pending -> ready -> in_progress -> review -> completed
                         |            |
                         v            v
                       blocked <------+
```

To select work, resolve local dependencies, verify external contracts, confirm the module gate and approvals, compare exclusive paths, confirm authority, then record the path claim. Numeric order never overrides the graph.

## Concurrency

At most three Luna workers run concurrently. Parallel work requires the same approved group, completed dependencies, disjoint paths, and no shared public contract, dependency, lockfile, root config, native config, generated project, or fixture.

## Template selection

- General technical unit: [`_templates/task.md`](_templates/task.md)
- Licensed visual, font, audio, or motion asset: [`_templates/asset.md`](_templates/asset.md)
- Individual screen: [`_templates/screen.md`](_templates/screen.md)
- Multi-screen flow: [`_templates/flow.md`](_templates/flow.md)
- Device/native integration: [`_templates/native-capability.md`](_templates/native-capability.md)
- Supabase authentication integration: [`_templates/supabase-auth.md`](_templates/supabase-auth.md)
- Backend transport: [`_templates/transport-contract.md`](_templates/transport-contract.md)
- On-device schema: [`_templates/local-storage-change.md`](_templates/local-storage-change.md)
- Clinical presentation: [`_templates/clinical-surface.md`](_templates/clinical-surface.md)
- Generative UI widget: [`_templates/generative-widget.md`](_templates/generative-widget.md)
- Module or activation gate: [`_templates/release-gate.md`](_templates/release-gate.md)

Templates guide authors. Executable leaves repeat every applicable detail.

## Evidence and prohibited language

Every leaf passes worker self-review, root reviews, fresh tests, platform checks, staged-path review, secret/artifact scan, focused commit, and ledger update. Screenshots supplement but never replace assertions and accessibility verification.

Do not write unresolved placeholders or vague instructions such as `TBD`, `TODO`, "handle errors", "add tests", "similar to", or "use the appropriate component".

When implementation differs from a leaf, stop and amend the contract. Convenience never broadens authorization, clinical behavior, device access, retention, or payment scope.
