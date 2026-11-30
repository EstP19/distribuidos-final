# Module 08 Growth Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development when executing this plan.

**Goal:** Replace the Module 08 mobile growth mocks and direct clinical-table access with a versioned, child-scoped Agent Trujillo contract, then verify the measurement, history, evaluation, chart, status, and export flows on Android.

**Architecture:** Agent Trujillo owns persistence, authorization, clinical calculations, package provenance, and safe unavailable outcomes. The mobile app owns native screens and typed boundary adapters. The existing Supabase Auth/session and active-child context are reused; no new mobile clinical database path is introduced.

**Tech Stack:** Expo SDK 57, React Native New Architecture, Expo Router, strict TypeScript, Jest, React Native Testing Library, Agent Trujillo Creciendo HTTP channel, Supabase only through approved backend/auth boundaries.

**Spec:** `docs/superpowers/specs/2026-08-30-module-08-growth-contract-design.md`

## Global constraints

- Preserve unrelated working-tree changes.
- Do not edit `.env*`, credentials, generated `ios/` or `android/`, `node_modules/`, or production/cloud state.
- Use TDD: add a failing test, capture RED, implement the smallest complete change, then capture GREEN.
- Do not calculate age, corrected age, units, Z-scores, percentiles, statuses, or clinical limits in mobile code.
- Do not use direct Supabase Database helpers for growth; use the authenticated Agent Trujillo channel.
- Preserve exact decimal lexemes, explicit units, provenance, child scope, idempotency, cancellation, and safe negative states.
- Do not log names, child IDs, measurements, conversations, tokens, or request payloads.
- Android is the approved manual acceptance platform for this run; do not claim iOS evidence.
- Do not mark a roadmap leaf completed until its focused test, typecheck/lint impact, review, and commit evidence exist.

## Task 1: Establish and test the backend Creciendo anthropometry contract

**Repositories:** `AgentTrujillo` only, with route-contract evidence mirrored in the mobile plan.

**Files:** existing `agent/channels/creciendo.ts` wiring, new route/service files under `src/channels/creciendo/routes/`, and backend route tests. Do not modify Supabase schema or clinical packages.

**Work:** Add authenticated GET/POST anthropometry and GET growth-summary handlers. Reuse the existing trusted child-scope, anthropometry repository, growth-series repository, `register_anthropometry`, and `get_growth_summary` contracts. Validate content type, version headers, idempotency, child context, decimal strings, confirmation, and safe error statuses. Return only backend-authored values and package provenance. Add malformed, duplicate, foreign-child, unavailable-package, and cancellation tests.

**Verification:** focused backend route tests, typecheck, build, and existing Creciendo channel tests. Record the exact response schemas and route registration evidence.

## Task 2: Replace permissive mobile growth parsers

**Repositories:** mobile only.

**Files:** `src/modules/growth/growth-contracts.ts` and its test.

**Work:** Define immutable versioned request/response envelopes, exact decimal-string values, source/method/unit enums, backend statuses, age basis, warnings, package provenance, and exhaustive safe errors. Reject unknown versions, invalid scope, missing required fields, and malformed numeric lexemes. Preserve raw decimal strings for presentation.

**Verification:** focused contract tests for positive, malformed, unknown-version, unknown-status, scope mismatch, precision, and unavailable-package fixtures.

## Task 3: Add a typed mobile Agent Trujillo growth client

**Repositories:** mobile only.

**Files:** the existing approved HTTP client boundary and `src/modules/growth/measurement-submit.ts`, `src/modules/growth/growth-evaluation-client.ts`, plus tests named by their leaves.

**Work:** Implement GET history, POST submit, and GET growth-summary through the authenticated channel. Attach immutable active-child context, `Idempotency-Key`, version headers, timeout/cancellation, and typed parsing. Retrying a command reuses its key. Never synthesize a measurement or evaluation after a transport/backend failure.

**Verification:** mocked transport tests for auth, child isolation, duplicate response, malformed response, timeout, cancellation, network failure, and backend safe statuses.

## Task 4: Make the measurement flow authoritative

**Files:** `src/modules/growth/measurement-flow.ts`, `src/modules/growth/growth-store.ts`, measurement routes under `src/app/(app)/growth/new/`, and detail route only where the corresponding leaf allows it.

**Work:** Remove hard-coded child/care-space IDs, in-memory success fallback, direct Supabase anthropometry helpers, and ignored background writes. Keep draft form state local and bounded; only confirmed backend responses enter the store. Add the missing detail route behavior if still absent. Handle confirmation-required, duplicate, validation, unauthorized, offline, and unavailable states visibly.

**Verification:** flow/store tests, route tests, isolation tests, and Android manual create/retry/detail scenario.

## Task 5: Complete history, detail, evaluation, chart, and status presentation

**Files:** existing growth screens and `src/modules/growth/presentation/*`, limited to the relevant Module 08 leaves.

**Work:** Render backend values without recalculation. Show chronological/corrected age only when supplied, exact units, source, standard/package provenance, warnings, and explicit unavailable/insufficient/excluded states. Keep chart content paired with an accessible text/table equivalent and avoid diagnosis language. Cancel stale work on child switch.

**Verification:** component/route accessibility tests, maximum-text and screen-reader semantics review, sibling-switch and stale-response tests, and Android development-build screenshots/log review with privacy-safe output.

## Task 6: Route export through backend-authoritative data

**Files:** `src/modules/growth/growth-export.ts` and its test, plus only the export route integration needed by its leaf.

**Work:** Export the validated backend-authored summary with disclaimer, source/provenance, statuses, and child scope. Do not assemble a clinical interpretation from local measurements. Preserve native share cancellation and guaranteed temporary-file cleanup.

**Verification:** export tests for empty/unavailable/partial data, share cancellation, cleanup, and no sensitive path leakage.

## Task 7: Reconcile roadmap and close the Android gate

**Files:** `ROADMAP.md`, `docs/verification/module-08/growth-gate.md`, and only the relevant Module 08 leaf metadata/evidence files.

**Work:** Reconcile the stale “completed” table and evidence with actual commits. Mark only proven leaves complete; leave any clinically blocked leaf explicitly blocked with its missing approval or backend dependency. Record backend contract/version, tests, Android device/build details, isolation/privacy checks, and residual iOS deferral. Do not claim Module 08 closed until CR-08-20 criteria are truly satisfied.

**Verification:** full applicable mobile/backend verification, staged-path/secret/artifact scan, `npm run typecheck`, `npm run lint`, `npx expo install --check`, `npx expo-doctor`, Android development-build acceptance, and focused gate review.

## Recovery and review protocol

Each task is executed sequentially because it changes public contracts, stores, route semantics, or clinical presentation. One worker owns one declared path set. After each worker: inspect the diff, run focused tests, review against the task and spec, and record the result in the SDD ledger before proceeding. Any load-bearing conflict is parked and resolved in the ledger before code changes continue.
