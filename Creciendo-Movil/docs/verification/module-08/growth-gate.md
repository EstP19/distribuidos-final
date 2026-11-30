# Module 08 Verification Evidence: Anthropometry and Growth

- **Module**: `08-anthropometry-and-growth`
- **Work Units Completed**: Capture/history transport and safety hardening are implemented locally, but no leaf is closed until root review, focused commits, and Android evidence are recorded.
- **Status**: IN PROGRESS — Agent Trujillo capture/history routes are mounted and protected; the approved growth package and clinical presentation gate remain pending.
- **Date**: 2026-09-01

> This document supersedes the historical 2026-08-23 evidence below. The current evidence validates the typed capture/history boundary and safety states, but it does not close the module: clinical evaluation remains explicitly unavailable until an approved package is composed, and the full Android leaf acceptance gate remains pending.

## Current local verification — 2026-09-01

The user-authorized validation scope is Docker/local only, using synthetic `DEV_ONLY` fixtures. No hosted Supabase migration, deployment, package release, or remote data mutation was performed.

- Agent Trujillo local health: `GET /eve/v1/health` returned HTTP `200`.
- Unauthenticated anthropometry request: `GET /creciendo/v1/anthropometry` returned HTTP `401`, confirming the route remains protected.
- Local authenticated HTTP scenario: Auth account creation `200`, sign-in `200`, onboarding create `201`, idempotent replay `200`, same child identifier on replay, and all extended child fields persisted.
- Docker Supabase local health: Auth health returned HTTP `200`; the local database schema contract passed 18 tests.
- Android emulator `emulator-5554`: host connectivity to Agent Trujillo `2000` and Supabase `54321` passed; Metro ran on `8083`; cold launch of `com.creciendo.app` passed with zero sampled fatal Android/React exceptions.
- Authenticated Android UI scenario: the local account signed in, the directory selected `Nico`, the dashboard rendered the backend weight preview, the growth history rendered three persisted measurements, and the curves screen rendered three `DEV_ONLY_WHO_2006` points. Switching to the empty height metric displayed the safe “No hay evaluaciones para esta métrica” state without reusing weight points.
- Authenticated Android write scenario: after the short-lived child context had expired, the growth store renewed it before submission; `12.7 kg` and a later `12.8 kg` were accepted from the native flow, the app returned to history without an error, and the history/summary probe reached six persisted records/points. A race regression test also confirms that a late refresh cannot restore a previous child scope.
- Backend focused route/auth/runtime tests passed: 45 tests; backend typecheck and build passed.
- Mobile growth verification passed: 21 suites / 107 tests; the context-renewal regression is covered by `growth-store.test.ts`; the final full suite passed 259 suites / 811 tests; mobile typecheck and lint passed.
- The aggregate `npm run verify` passed typecheck, lint, all 259 suites, native-only, thin-route, and scope checks. The local `.env` remains available to the developer but is no longer tracked by Git.
- Local growth persistence regression: direct RPC initially exposed `anthropometry_history_immutable`; two forward-only local migrations now allow only the initial `source_note` enrichment and skip it on idempotent replay. The formal no-package path still returns `RULE_UNAVAILABLE`. Separately, the explicit local `DEV_ONLY` evaluator passed the authenticated flow: create `201`, replay `200`, history `200`, and summary `200` with three `DEV_ONLY_WHO_2006` points. This local evaluator does not activate a production package or release.

This evidence closes the transport/persistence uncertainty for local capture and history, but it does not authorize clinical output. The growth route must continue returning `rule_unavailable` until an approved, checksum-bound growth package and release are available. The two local migrations were not pushed to hosted Supabase.

## Historical Verification Results (superseded)

1. **Typecheck & Linting**:
   - `tsc --noEmit`: 0 errors
   - `expo lint`: 0 warnings/errors

2. **Automated Testing Suite**:
   - Jest Suites: 129 passed, 129 total
   - Tests: 378 passed, 378 total

3. **Platform Constraints & Architecture**:
   - `verify:native-only`: 100% Passed (Zero web DOM/CSS or browser fallbacks)
   - `verify:routes`: 100% Passed (Thin route architecture enforced)
   - `verify:scope`: 100% Passed (No forbidden path modifications)

4. **Clinical Safety & Isolation**:
   - Client calculates ZERO Z-scores, percentiles, or WHO curves (Rule 12).
   - Strict care space & child context isolation across all measurements.
   - Non-diagnostic copy & extreme value confirmation workflows implemented.
