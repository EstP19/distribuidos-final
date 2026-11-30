# Mobile Transport Contract Authoring Template

Use [`task.md`](task.md) with `work_unit_type: transport-contract` and add:

- exact method, versioned route, headers, request schema, response schema, and `requestId` handling;
- trusted source of bearer authentication and active-child context;
- Zod or equivalent runtime validation of every untrusted response and stream event;
- command idempotency-key creation, reuse, expiry, conflict, and retry behavior;
- UTC instant, IANA timezone, decimal quantity, and explicit unit semantics;
- typed mapping for authentication, child-context, validation, confirmation, entitlement, conflict, rate-limit, clinical-rule, and provider failures;
- timeout, cancellation, backgrounding, network loss, replay, ordering, and stale-response behavior;
- cache-key dimensions and invalidation rules;
- NDJSON sequence/resume behavior or Realtime invalidation behavior when applicable;
- mock server or fixture paths and malformed/adversarial payload cases;
- explicit prohibition on direct database access and on logging payload bodies.

The mobile client adapts backend truth; it does not silently repair or calculate missing clinical fields.
