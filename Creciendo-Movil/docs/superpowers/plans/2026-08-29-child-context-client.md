# Implement signed child-context acquisition

## Global Constraints

- Implement only `CR-06-02` from `roadmap/06-active-child-and-dashboard/02-child-context-client.md`.
- Change only `src/modules/dashboard/child-context-client.ts` and `src/modules/dashboard/child-context-client.test.ts`.
- Agent Trujillo is authoritative for child authorization and persistence; the mobile client must never infer authorization from local IDs.
- Send the Supabase bearer token and the canonical versioned child-context request; do not send guardian or care-space IDs as authority.
- Validate every untrusted response before creating a scope; reject malformed, expired, foreign, revoked, or stale results without exposing protected data.
- Do not add dependencies, persistence, logs containing user or clinical data, native files, web code, route changes, or environment edits.

## Task 1

Implement `CreciendoChildContextClient` as the signed child-context transport boundary. Preserve deterministic transport injection for tests, replace the default mock with the canonical Agent Trujillo request, validate the response and expiry, map safe typed failures, and cover success, auth/config validation, malformed/expired/foreign responses, cancellation, retries, stale scope, cleanup, and no token leakage in tests.

## Decisions

- Use the existing `getSupabaseClient()` session and agent URL; use the existing HTTP boundary rather than direct Supabase database access.
- The request body is `version`, UUID `childId`, opaque nonce, and negotiated capabilities. `guardianId` and `careSpaceId` remain local scope metadata and are never sent as authorization claims.
- The client creates a local `ActiveChildScope` only after the backend response references the requested child and returns a future expiry and safe display name.
