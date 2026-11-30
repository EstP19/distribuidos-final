# Creciendo Atomic Roadmap Harness Design

**Date:** 2026-08-16

**Status:** Approved

**Scope:** Development roadmap for the canonical `creciendo` Expo mobile repository

## Purpose

Create an execution harness for fresh GPT-5.6 Luna workers to implement Creciendo one independently reviewable unit at a time. Agent Trujillo supplies documentary mechanics only. Creciendo's product terminology, mobile architecture, screens, flows, device behavior, and backend-consumer contracts determine every module and leaf.

## Product boundary

Creciendo targets iOS and Android with Expo SDK 57 and React Native New Architecture. It is verified through development builds, not web export. The roadmap contains development work only: no store publication, listing administration, production submission, or professional portal.

All capabilities remain freely available until the final commerce module deliberately introduces provider-neutral entitlements and native paywalls. Backend calculations, authorization, persistence, Eve tools, and clinical packages remain in `agent-trujillo`.

## Harness architecture

- `AGENTS.md` is the worker contract.
- `ROADMAP.md` is the status and evidence ledger.
- `roadmap/README.md` defines frontmatter, statuses, concurrency, templates, and evidence.
- Every module README defines gates, graph, approved parallel groups, index, verification, and handoff.
- Every numbered leaf owns one outcome, exact paths, failure behavior, platform checks, evidence, and commit.
- Local IDs use `CR-*`; backend dependencies use `external_dependencies` with `AT-*` identifiers.

## UI architecture

`src/ui` is Creciendo's visual boundary. BNA UI open-code source is the preferred accelerator. `@expo/ui` supplies real SwiftUI or Jetpack Compose controls when their native behavior is better. Expo Router owns navigation semantics. Other native libraries are allowed through explicit compatibility and accessibility gates.

iOS and Android may present differently while preserving behavior, meaning, clinical copy, data contracts, and accessibility.

Because Creciendo is an existing project, BNA scaffold commands are not applied over the repository. Workers inspect the BNA registry, use dry-runs, and adopt selected source into Creciendo-owned boundaries. The BNA Supabase Auth starter is a required design reference for authentication screens, PKCE, deep links, AppState refresh, route guards, and large encrypted session storage. Its demo database, migrations, public-storage choices, deployment operations, and generic direct-query architecture are not inherited.

Supabase Auth is canonical. Supabase database, RLS, Storage, and Realtime remain part of the wider platform, but clinical screen operations consume the explicitly approved Agent Trujillo or signed-storage contract rather than treating BNA examples as authority.

Visual, font, motion, sound, and illustration assets may use Envato Elements or permissively licensed free sources. Each asset is treated as a supply-chain input: the roadmap records provenance, author, license, project registration, checksums, transformations, attribution, privacy review, platform embedding rights, and replacement strategy. Preview media and unknown-license downloads are never assumed safe to ship.

## Approved modules

1. Mobile runtime and harness.
2. Design system and native navigation.
3. Configuration, transport, and device storage.
4. Authentication and session security.
5. Onboarding, care spaces, and children.
6. Active child and dashboard.
7. Private documents, media, and permissions.
8. Anthropometry and growth.
9. Immunization.
10. Medication and adherence.
11. Development journal.
12. Nutrition guidance.
13. Chat and Generative UI.
14. Mobile security, resilience, and quality.
15. Commerce, paywalls, and entitlements.

## Execution and success

Future workers use `gpt-5.6-luna` with reasoning `max`. The root agent selects leaves, claims paths, resolves ambiguity, reviews diffs, performs fresh verification, commits, and records evidence. At most three workers execute concurrently in approved disjoint groups.

The roadmap is complete when every indexed leaf exists, dependencies resolve, ownership is collision-checkable, each screen and capability has a precise contract, no placeholders remain, iOS and Android acceptance is explicit, commerce stays last, and no web or publication work exists.
