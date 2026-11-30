# Module 08 Growth Contract Design

## Decision

Module 08 will be completed contract-first across the mobile client and the
`AgentTrujillo` Creciendo HTTP channel. Agent Trujillo remains authoritative
for persistence, authorization, units, age, corrected age, growth package
selection, Z-scores, percentiles, classifications, and unavailable states.
The mobile client will only collect guardian observations, submit confirmed
commands, render validated backend responses, and provide native presentation.

## Boundary

The public contract is versioned and child-scoped:

- `GET /creciendo/v1/anthropometry` returns confirmed measurements for the
  signed active child and care space.
- `POST /creciendo/v1/anthropometry` submits a confirmed measurement with an
  `Idempotency-Key` and signed `X-Child-Context`.
- `GET /creciendo/v1/anthropometry/growth` returns the backend-authored growth
  series and package provenance.

The exact JSON schemas are defined by the backend route and mirrored by the
mobile runtime parsers. Decimal clinical quantities remain decimal strings;
the mobile app never converts them to JavaScript numbers for clinical meaning.
Unknown schema versions, packages, statuses, child scopes, or fields required
for safe rendering are rejected into an explicit unavailable/error state.

## Submission

The measurement flow keeps guardian-entered observation data separate from the
backend-confirmed measurement. A submission includes measurement type, exact
value, unit, occurrence instant, method, source, optional safe note, explicit
confirmation for an extreme value when required, and an idempotency key. A
successful response is accepted only when its child and care-space scope match
the immutable request scope. Retries reuse the same idempotency key.

## Read and presentation

History and details consume confirmed backend measurements. Growth summaries
consume backend-authored points and show source, unit, age basis, status,
warnings, and provenance. Calculated points may show the returned percentile
and Z-score; `rule_unavailable`, `insufficient_data`, and `excluded` points
never receive invented replacements. Export uses a backend-authored summary,
not a mobile recalculation.

## Isolation and lifecycle

Every request carries the active child context. Changing child, logging out,
or losing authorization cancels in-flight work and invalidates late responses.
No hard-coded child/care-space fallback, direct Supabase clinical query, or
background write is allowed. No clinical source of truth is stored locally.

## Acceptance scope

Android development-build verification is the current user-approved acceptance
scope. iOS remains a deferred evidence item, not a claim of completion. The
module still preserves the native-only, accessibility, privacy, and clinical
safety requirements for both platforms in code and tests.
