# Onboarding Persistence Contract

## Goal

Allow an authenticated guardian to create one care space and its first child through a single authorized, atomic, idempotent Agent Trujillo operation.

## Public boundary

Agent Trujillo exposes `POST /creciendo/v1/onboarding` for this operation. The route is an amendment to the current five-route Creciendo surface and must be versioned in the backend contract before mobile consumption.

The mobile app sends the Supabase access JWT only as `Authorization: Bearer <access-token>`. The guardian identity is derived from that JWT by the backend. The body never contains `guardianId`, service credentials, database identifiers, or authoritative permissions.

## Request contract

```json
{
  "contractVersion": "onboarding.v1",
  "idempotencyKey": "opaque-client-key",
  "careSpace": { "name": "Familia García" },
  "child": {
    "givenNames": "Ana García",
    "birthDate": "2024-04-12",
    "referenceSex": "female",
    "countryOfCare": "CO",
    "timezone": "America/Bogota",
    "isPremature": false,
    "gestationalAgeWeeks": null,
    "allergies": []
  },
  "guardianRelationship": "parent",
  "privacyConsentAccepted": true
}
```

The backend validates a closed schema, bounded lengths, ISO date, IANA timezone, `CO|US`, `male|female`, non-negative gestational age when premature, and the consent requirement. Unknown fields and client-supplied IDs are rejected.

## Success and replay

The successful projection is:

```json
{
  "contractVersion": "onboarding.v1",
  "status": "created",
  "careSpaceId": "uuid",
  "childId": "uuid",
  "resourceVersion": 1
}
```

The same guardian, operation, idempotency key, and request fingerprint return the same projection without duplicate rows. Reusing a key with a different request returns `409 ONBOARDING_IDEMPOTENCY_CONFLICT`.

## Atomic persistence

One backend transaction creates `care_spaces`, `care_space_members`, `children`, `child_access`, and the consent record. A failed transaction creates no partial care space, membership, child, access, or consent. The backend derives owner and access fields from the authenticated guardian and fixed server policy.

## Stable public errors

The route returns only these public codes: `INVALID_REQUEST`, `UNAUTHORIZED`, `FORBIDDEN`, `IDEMPOTENCY_CONFLICT`, `ONBOARDING_ALREADY_EXISTS`, `SERVICE_UNAVAILABLE`, and `INTERNAL_ERROR`. It never returns SQL, stack traces, policy details, tokens, or unauthorized-resource existence.

## Mobile behavior

The mobile boundary validates the response before treating onboarding as confirmed. It uses the existing authenticated transport and sends a fresh idempotency key for each confirmed draft intent, retaining the same key across a retry. Network failure, `5xx`, or malformed response leaves the draft pending and does not navigate to success. The client never calls Supabase Database for onboarding persistence.

## Verification

Backend tests prove schema rejection, authorization, atomic rollback, same-key replay, conflicting replay, duplicate prevention, and guardian/child isolation. Mobile tests prove request mapping, response validation, one retry with the same key, safe errors, and no direct Supabase table write. Android development-build verification uses a non-production account and records the returned IDs without logging names or tokens.
