# Active child state implementation

## Global Constraints

- Implement only `CR-06-01` from `roadmap/06-active-child-and-dashboard/01-active-child-state.md`.
- Change only `src/modules/dashboard/active-child-state.ts` and `src/modules/dashboard/active-child-state.test.ts`.
- Keep backend authorization authoritative; this module represents local state and must not issue or infer authorization.
- Preserve guardian, care-space, and child isolation; reject mismatched scopes and stale transitions.
- Use immutable versioned scope data and discriminated state results.
- Do not add dependencies, persistence, logs containing user or clinical data, native files, web code, or route changes.

## Task 1: Implement active-child state and immutable scope

Implement the exact outcome, states, transitions, validation, cleanup, stale-response protection, and tests required by CR-06-01. The existing file is a placeholder and may be replaced within the declared paths. The test suite must cover none, selecting, active, refreshing, forbidden, expired, revoked, switching, invalid scope, cancellation/stale completion, and clear behavior without leaking protected data.
