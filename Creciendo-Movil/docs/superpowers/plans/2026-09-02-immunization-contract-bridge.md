# Immunization Contract Bridge Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create a versioned, fail-closed transport contract for AgentTrujillo's Creciendo immunization status and declared-administration boundaries.

**Architecture:** Add a pure backend channel contract module with Zod schemas and safe projections. It consumes authorized-domain results through explicit ports and produces public JSON only; it does not perform authorization, clinical calculation, persistence, or UI work. The mobile adapter will consume this contract in a later atomic unit.

**Tech Stack:** TypeScript, Zod, Vitest, AgentTrujillo Creciendo channel conventions, Expo SDK 57 mobile contract conventions.

**Spec:** `docs/superpowers/specs/2026-09-02-immunization-contract-bridge-design.md`

## Global Constraints

- AgentTrujillo owns authorization, clinical calculations, package selection, persistence, and idempotency.
- The mobile client never calculates clinical values and never writes clinical tables directly.
- Colombia PAI and United States ACIP remain separate.
- Unknown or unavailable data produces an explicit safe state.
- Existing dirty user changes are preserved; only declared task paths are staged.
- No production, Supabase, EAS, store, or remote mutation is performed.

### Task 1: Add the public immunization contract module in AgentTrujillo

**Files:**
- Repository: `C:/Users/ACER/Documents/OIDUTS-88/projects/AgentTrujillo`
- Create: `src/channels/creciendo/immunization-contract.ts`
- Test: `tests/channels/creciendo/immunization-contract.test.ts`

**Interfaces:**
- Consumes: trusted domain evaluation data equivalent to `VaccinationScheduleEvaluation` and a child-scoped `AuthorizedChildScope`.
- Produces: `CRECIENDO_IMMUNIZATION_VERSION`, `IMMUNIZATION_STATUS_RESPONSE_SCHEMA`, `IMMUNIZATION_ADMINISTRATION_REQUEST_SCHEMA`, `IMMUNIZATION_ADMINISTRATION_RESPONSE_SCHEMA`, `projectImmunizationStatus`, `parseAdministrationRequest`, and `publicImmunizationError`.

- [ ] **Step 1: Write the failing tests**

  Add focused tests for a valid CO status projection, a valid US status projection, unknown status rejection, cross-country package rejection, duplicate assessment rejection, explicit unavailable status, invalid administration confirmation, invalid idempotency key, and stable public error mapping.

- [ ] **Step 2: Run the focused tests and verify RED**

  Run from `C:/Users/ACER/Documents/OIDUTS-88/projects/AgentTrujillo`:

  ```powershell
  npx vitest run tests/channels/creciendo/immunization-contract.test.ts
  ```

  Expected: FAIL because the contract module and exports do not exist yet.

- [ ] **Step 3: Implement the minimal schemas and projections**

  Use strict Zod schemas with these exact values:

  ```ts
  const VERSION = "creciendo.immunization.v1" as const;
  const COUNTRY = z.enum(["CO", "US"]);
  const STATUS = z.enum(["applied", "upcoming", "due", "overdue", "not_applicable", "review_required"]);
  ```

  The status projection must include `version`, `requestId`, `childId`, `careSpaceId`, `country`, `asOfDate`, `package`, and `assessments`. Each assessment includes `id`, `ruleCode`, `seriesCode`, `doseCode`, `doseNumber`, `status`, `reasonCode`, `dueFrom`, `dueUntil`, and bounded source references. The projection must reject a package whose country differs from the authorized scope and must reject duplicate `(ruleCode, seriesCode, doseCode, doseNumber)` identities.

  The administration request must accept only `version`, `administeredOn`, `productLabel` or `productIdentifier`, optional `location`, `evidenceDraftId`, and `confirmed: true`; it must reject client-supplied `childId`, `careSpaceId`, country, package, antigens, or clinical status. The response must include `version`, `requestId`, `outcome`, `administeredOn`, `country`, `productCode`, `packageVersion`, `algorithmId`, and assessments. Error projection must expose only stable codes and retryability.

- [ ] **Step 4: Run focused and broad backend verification**

  ```powershell
  npx vitest run tests/channels/creciendo/immunization-contract.test.ts
  npm run typecheck
  npm run test:immunization
  ```

  Expected: all commands exit 0; the focused file reports all contract cases passing.

- [ ] **Step 5: Review the scoped diff**

  ```powershell
  git diff --check -- AgentTrujillo/src/channels/creciendo/immunization-contract.ts AgentTrujillo/tests/channels/creciendo/immunization-contract.test.ts
  git status --short -- AgentTrujillo/src/channels/creciendo/immunization-contract.ts AgentTrujillo/tests/channels/creciendo/immunization-contract.test.ts
  ```

  Confirm no generated files, secrets, PHI, Supabase mutations, route registration, or unrelated dirty changes are included.

- [ ] **Step 6: Commit only the atomic backend contract**

  ```powershell
  git add AgentTrujillo/src/channels/creciendo/immunization-contract.ts AgentTrujillo/tests/channels/creciendo/immunization-contract.test.ts
  git commit -m "feat(creciendo): define immunization transport contract"
  ```

  This commit is the external dependency evidence for the later mobile `CR-09-01` adapter. It does not close the module 09 gate.

### Task 2: Mount the authenticated status route in AgentTrujillo

**Files:**
- Repository: `C:/Users/ACER/Documents/OIDUTS-88/projects/AgentTrujillo`
- Create: `src/channels/creciendo/routes/immunization-status.ts`
- Modify: `agent/channels/creciendo.ts`
- Test: `tests/channels/creciendo/routes/immunization-status.test.ts`

**Interfaces:**
- Consumes: `AuthorizedChildScope`, `VaccinationSchedulePort`, `projectImmunizationStatus`, and the existing `withProductionChannelAuth` boundary.
- Produces: authenticated `GET /creciendo/v1/immunization/status` with `X-Child-Context`, package-country validation, explicit unavailable state, and no raw domain output.

- [ ] Write a failing route test for valid scope, missing scope, unavailable package, and cross-country evaluation.
- [ ] Run `npx vitest run tests/channels/creciendo/routes/immunization-status.test.ts` and verify RED.
- [ ] Implement the injected route handler and register exactly one `GET` route through the existing channel boundary.
- [ ] Run the focused test, `npm run typecheck`, `npm run build`, and the runtime route discovery check.
- [ ] Commit only the route and its tests with `feat(creciendo): expose immunization status route`.

### Task 3: Mount the confirmed administration command in AgentTrujillo

**Files:**
- Repository: `C:/Users/ACER/Documents/OIDUTS-88/projects/AgentTrujillo`
- Create/modify: `src/channels/creciendo/routes/immunization-administration.ts`, `agent/channels/creciendo.ts`
- Test: `tests/channels/creciendo/routes/immunization-administration.test.ts`

The handler must derive child scope from `X-Child-Context`, require `confirmed: true`, require a valid `Idempotency-Key`, invoke the existing domain command, and expose only the versioned administration projection. It must prove duplicate replay, conflict, revoked scope, malformed declaration, and no false success after persistence failure.

### Task 4: Mobile adapter follows the accepted backend contract

**Files:**
- Repository: `C:/Users/ACER/Documents/OIDUTS-88/projects/Creciendo-Movil`
- Modify: `src/modules/immunization/immunization-contracts.ts`, `src/modules/immunization/administration-submit.ts`
- Test: `src/modules/immunization/immunization-contracts.test.ts`, `src/modules/immunization/administration-submit.test.ts`

Remove silent synthetic success and the `/api/v1/care-spaces/...` endpoint. Use `/creciendo/v1`, validate the accepted response, preserve backend status values, and return an explicit unavailable/network/error result when transport is absent or invalid. No client-side clinical calculation or scope authority is added.
