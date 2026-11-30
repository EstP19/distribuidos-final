# Immunization Contract Bridge Design

**Date:** 2026-09-02
**Scope:** Atomic 09-00, contract reconciliation between AgentTrujillo and Creciendo Mobile.

## Goal

Establish one versioned public contract for the immunization status read path and the declared-administration command so the mobile client can consume backend-authorized results without clinical calculation, direct database access, or fabricated success.

## Current problem

The mobile implementation expects `/api/v1/care-spaces/...` responses shaped as `ImmunizationScheduleSummary`, while AgentTrujillo's public Creciendo channel uses `/creciendo/v1`, exposes no immunization HTTP routes, and its trusted domain results use lower-case statuses and country/package/assessment fields. The current mobile fallback returns synthetic success and storage URLs when no transport is supplied.

## Design

AgentTrujillo remains the only owner of child authorization, country package selection, clinical evaluation, confirmation, idempotency, and persistence. The public channel will expose only child-scoped projections:

- `GET /creciendo/v1/immunization/status` returns a versioned status envelope containing the authorized scope reference, country, active package identity, deterministic assessments, due windows, and source references.
- `POST /creciendo/v1/immunization/administrations` accepts a confirmed declaration and `Idempotency-Key`; the server derives child identity from the active child context, validates the declaration, persists through the immunization domain, and returns a versioned result or a stable safe error.

The first implementation unit defines and validates these transport schemas and pure projections with injected ports. Production route composition is a later atomic unit after the schema tests are accepted. No mobile screen, clinical package, Supabase schema, or generated native project changes are included here.

## Contract invariants

- Public version: `creciendo.immunization.v1`.
- Countries are exactly `CO` and `US`; PAI and ACIP are never merged.
- Statuses are exactly `applied`, `upcoming`, `due`, `overdue`, `not_applicable`, and `review_required`.
- Dates are calendar dates (`YYYY-MM-DD`) and are never calculated by the client.
- Responses contain no provider errors, service credentials, raw documents, prompts, or database rows.
- Unknown versions, countries, statuses, duplicate assessment identities, malformed sources, and cross-country packages fail closed.
- A missing package or unavailable rule returns an explicit unavailable result, never an empty successful schedule.
- Mutations require explicit guardian confirmation and a valid idempotency key.

## Acceptance evidence

The unit is accepted when its focused contract tests prove positive parsing, malformed input rejection, country separation, unknown status rejection, unavailable-state behavior, duplicate detection, confirmation/idempotency requirements, and safe public error mapping. Typecheck and the backend immunization test suite must remain green. The source remains unmounted until the next unit adds authenticated route composition.
