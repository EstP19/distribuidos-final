# Onboarding Persistence Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task with review checkpoints.

**Goal:** Replace direct mobile Supabase writes with an authenticated, atomic, idempotent Agent Trujillo onboarding command that persists the care space, first child, access, and consent safely.

**Architecture:** Agent Trujillo owns authentication-derived identity, authorization, validation, transactionality, idempotency, and persistence behind `POST /creciendo/v1/onboarding`. Creciendo owns only the typed request adapter, response validation, pending/error UI state, and local draft recovery. The two repositories exchange versioned JSON fixtures, never source imports.

**Tech Stack:** Eve 0.27.13, strict TypeScript, Zod, Supabase request-scoped persistence and forward-only migrations, Expo SDK 57, React Native New Architecture, Expo Router, existing Creciendo transport and draft store.

**Spec:** `docs/superpowers/specs/2026-08-28-onboarding-persistence.md`

## Global Constraints

- `agent-trujillo` is authoritative for onboarding authorization and persistence.
- The mobile client never writes `care_spaces`, `care_space_members`, `children`, `child_access`, or consent tables directly.
- The public route is exactly `POST /creciendo/v1/onboarding` with `contractVersion: "onboarding.v1"`.
- Guardian identity is derived from the Supabase access JWT; no `guardianId` is accepted as authority in the request body.
- Mutations require `idempotencyKey` and replay with the same fingerprint must not duplicate rows.
- Conflicting reuse of an idempotency key returns `409 ONBOARDING_IDEMPOTENCY_CONFLICT`.
- Partial persistence is forbidden; a failed transaction leaves no onboarding records.
- Names, IDs, tokens, consent payloads, and child data stay out of logs and diagnostics.
- No Supabase Cloud, production, deployment, billing, or remote mutation is performed without explicit separate authorization.
- Creciendo remains native-only, Android and iOS contract-compatible, and uses Expo SDK 57 APIs only.

---

### Task 1: Backend contract and route design

**Files:**
- Create or modify only the backend contract, schema, route, and test paths declared by the backend amendment after its roadmap leaf is created.
- Test: backend route/schema tests and isolated persistence tests in the corresponding declared backend paths.

**Interfaces:**
- Produces `POST /creciendo/v1/onboarding`, request/response schemas, public error mapping, and a machine-readable fixture consumed by mobile.
- Consumes the existing Supabase JWT authenticator, request-scoped repository conventions, and the current Creciendo channel composition.

- [ ] Read backend `AGENTS.md`, `ROADMAP.md`, `roadmap/README.md`, the target module/leaf, installed Eve docs, current Creciendo channel routes, database types, and the platform foundation migration.
- [ ] Add the backend roadmap amendment/leaf before implementation because the current public five-route contract does not include onboarding creation.
- [ ] Write failing tests for closed request validation, derived guardian identity, authorization, atomic creation of the five related records, same-key replay, conflicting replay, duplicate prevention, and safe error mapping.
- [ ] Implement the route through the existing filesystem-discovered Creciendo channel boundary and a request-scoped persistence port; never add a direct client-facing Supabase table query.
- [ ] Use a forward-only migration or existing RPC only when the reviewed backend leaf proves the exact transaction and idempotency semantics; do not mutate linked Cloud state in this task.
- [ ] Export success/error fixtures with no real user data and document the exact contract version and response projection.
- [ ] Run backend focused tests, typecheck, build, lint, and local database tests; report any missing linked-Cloud prerequisite instead of claiming completion.

### Task 2: Mobile onboarding transport adapter

**Files:**
- Create: `src/modules/onboarding/onboarding-client.ts`
- Modify: `src/modules/onboarding/onboarding-submit.ts`
- Test: `src/modules/onboarding/onboarding-client.test.ts`, `src/modules/onboarding/onboarding-submit.test.ts`

**Interfaces:**
- Consumes the existing authenticated transport and `OnboardingFormState`/draft mapping.
- Produces `submitOnboarding` with a typed `created | pending | error` result and a stable idempotency key retained across retry.

- [ ] Write failing tests for exact request mapping, no guardian ID in body, authorization header delegation, response schema rejection, safe public errors, and same-key retry.
- [ ] Implement the client with the existing transport boundary and `POST /creciendo/v1/onboarding`; do not add axios, direct Supabase REST, or a second token store.
- [ ] Validate `contractVersion`, status, UUID-shaped IDs, and bounded resource version before returning success.
- [ ] Preserve the draft on network/server/malformed failure and expose a safe typed result for the route.
- [ ] Run focused mobile tests and typecheck.

### Task 3: Review route integration and direct-write removal

**Files:**
- Modify: `src/app/(onboarding)/review.tsx`
- Modify: `src/modules/platform/supabase-client.ts` only if required to remove the onboarding write export without affecting Auth reads.
- Test: the existing review/onboarding tests and a new regression test in the declared onboarding test path.

**Interfaces:**
- Consumes the adapter from Task 2 and the existing draft store.
- Produces navigation to completion only after backend-confirmed success; failures remain recoverable at review.

- [ ] Write a failing regression test proving review does not call Supabase table writes and does not clear the draft before success.
- [ ] Replace `saveOnboardingToSupabase` with the typed onboarding adapter, preserving loading, retry, safe error, and recovery behavior.
- [ ] Keep route files thin and do not add authoritative identity or clinical calculations to the UI.
- [ ] Run onboarding module tests, route tests, typecheck, lint, and architecture scanners.

### Task 4: Android end-to-end evidence and gate reconciliation

**Files:**
- Create/update only the declared verification record and roadmap evidence paths after Tasks 1–3 pass.

**Interfaces:**
- Consumes the backend fixture/endpoint and mobile adapter from previous tasks.
- Produces a reproducible Android development-build evidence record for non-production data creation and replay.

- [ ] Start local backend and mobile development services without exposing secrets or using production mutation.
- [ ] Execute onboarding with a non-production guardian account on the Pixel emulator.
- [ ] Verify the response IDs through an authorized backend read or test harness, verify same-key replay returns the same IDs, and verify a changed payload conflicts without a duplicate.
- [ ] Capture only privacy-safe evidence; do not record names, child IDs, tokens, or payloads in logs/screenshots.
- [ ] Run mobile full tests with the checkout root explicitly constrained, typecheck, lint, Expo checks, Android build/install/launch, and backend release checks.
- [ ] Reconcile `ROADMAP.md`: close `CR-05-18`/Module 5 only if its evidence is complete; otherwise mark the exact blocker and leave `CR-06-01` pending.
