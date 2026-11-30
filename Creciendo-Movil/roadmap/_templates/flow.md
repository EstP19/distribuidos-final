# Multi-Screen Flow Authoring Template

Use [`task.md`](task.md) with `work_unit_type: flow` and add:

- exact state machine states, events, guards, context, terminal states, and invalid transitions;
- route-to-state mapping and ownership of forward, back, cancel, resume, and restart behavior;
- draft persistence schema, version, guardian/child scope, expiry, and cleanup;
- behavior after process death, app upgrade, token expiry, child switch, permission denial, and backend conflict;
- per-step validation ownership and the final confirmation payload;
- prevention of double submit and stale completion;
- analytics-safe event names with no clinical values or identifiers;
- unit tests for every transition and integration tests for every supported route sequence;
- iOS gesture-dismiss and Android hardware/predictive-back behavior;
- an explicit statement that individual screen layout remains in separate screen leaves.

The flow owns orchestration, not screen presentation or backend authority.
