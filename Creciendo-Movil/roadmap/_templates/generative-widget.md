# Generative UI Widget Authoring Template

Use [`task.md`](task.md) with `work_unit_type: generative-widget` and add:

- exact allowlisted `kind` and integer `version`;
- local discriminated schema and safe parse behavior;
- presenter mapping and exhaustiveness check in the central widget registry;
- fields displayed to the guardian and fields intentionally hidden from model output;
- child/session binding and stale-stream rejection;
- pending, partial, complete, cancelled, malformed, unknown-version, and reconnect behavior;
- confirmation action schema, idempotency, expiry, and backend reauthorization where applicable;
- clinical copy/source rules and explicit ban on executing remote JSX, JavaScript, HTML, style, navigation, or arbitrary actions;
- accessible reading order, live update strategy, reduced motion, and action labelling;
- deterministic fixture, malformed payload, prompt-injection text, cross-child, replay, and unknown-widget tests;
- text-only safe fallback and privacy-safe telemetry event.

An `emergency_recommendation` widget has no buttons, links, phone numbers, maps, alarms, or side effects.
