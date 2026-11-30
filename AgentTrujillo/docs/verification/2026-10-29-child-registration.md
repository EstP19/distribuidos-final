# Child registration database verification — 2026-10-29

The user reported that child registration did not work in the Play Store release. Read-only catalog inspection of the expected linked project confirmed that initial `create_onboarding` is installed, including its profile metadata overload, but `create_child_in_care_space` is absent. The mobile review independently found non-atomic direct writes, swallowed errors and an incorrect additional-child wire version.

Installed files:

- `supabase/migrations/20261029190000_child_registration_atomic_rpc.sql`: self-contained forward correction; preserves the older unapplied migration and existing records.
- `supabase/tests/057_child_registration_atomic_rpc.test.sql`: 20 transactional pgTAP assertions with synthetic users and a final rollback.
- `supabase/migrations/20261029200000_colombia_privacy_definition.sql`: exact published Colombia privacy policy, separately approved by the user after the missing prerequisite was discovered.
- `scripts/diagnostics/child-registration-migration.mjs` and `child-registration-consent.mjs`: allowlisted project checks, controlled installation, rollback tests, linked RPC type projection, policy fingerprint verification and the explicitly authorized test-account acceptance.

The command creates the child first, then its access, declared allergies, current privacy consent and idempotency receipt in the same transaction. It qualifies all table references that could conflict with output columns. It rechecks current owner membership, membership validity, active care space and current consent before create **and** replay. Replays also require current child read access. Request-schema checks remain in the HTTP boundary; the RPC validates required fields and has a fixed empty search path. The operation ledger is private, and only authenticated callers receive execute permission. No service-role guardian path, generic client grant writer, clinical algorithm, automatic orphan repair or destructive operation is introduced.

The SQL test covers exact signature/grants, successful creation, immediate read/record child scope, allergy/consent persistence, stable replay, altered replay conflict, foreign guardian denial, expired membership before create and replay, revoked current consent, missing authentication, and absence of extra children after failures. All fixture changes and helpers roll back.

**Status: applied to the verified linked project; authenticated registration succeeded.** The user explicitly authorized linked installation and fictional child creation. Management API project metadata matched the expected project reference, `CreciendoApp`, region `us-east-1`, and `ACTIVE_HEALTHY` before changes. The original pending additional-child migration and its forward correction were applied together in one transaction with only their exact history entries; PostgREST schema reload was notified. No unrelated pending migration was pushed.

## Installed migrations and policy prerequisite

| Version | SHA-256 of migration |
| --- | --- |
| `20260902090000` | `3e775e937e2caf2f4855a8e42bb1527fed441914c3c6959ed7fffd613d95d4c7` |
| `20261029190000` | `86ca97f6bf6ce3fdd4fe43ade5074e5a943a87e2deeac0e41ca7b1da38ae01ee` |
| `20261029200000` | `2f9f5eb9b1a733bf2107e6437347cefc2bda98dd95293695061f574891a49959` |

The first live create reached the installed RPC but returned HTTP 409 `CONSENT_REQUIRED`. Read-only authoritative catalog queries established zero privacy definitions and zero consent records for the supplied test account. The user then explicitly approved using the published policy at `https://www.creciendo.com.co/legal/privacidad` for Colombia and accepting it only for this test account.

The URL returned HTTP 200 and the policy declares effective date 2026-09-24. The installed definition is version `2026-09-24`, jurisdiction `CO`, locale `es-CO`, with SHA-256 `a799169e648729430b7bbaf41ca6a12bdf7c59cb1d769190a11a934ac79742fc` of the exact downloaded UTF-8 HTML response. Installation checked that the downloaded document still matched this hash. A rollback preview left zero definitions and no history entry; the committed installation produced exactly one active definition and its exact migration-history entry. No development seed was promoted, and no US policy was invented.

The diagnostic then authenticated the supplied account, selected its existing owned family with valid child read/record access, rechecked active owner membership in the database transaction, and recorded exactly one account-level acceptance with explicit test-only provenance. This separately authorized management operation refuses to overwrite any conflicting existing consent decision. Child creation itself used the account's ordinary JWT through the HTTP API and automatically bound that acceptance to the new child. No existing profile/access grant was repaired and no other account acceptance was changed.

## Fresh verification

- Before installation: **20/20 SQL assertions passed** with the exact pending migrations and temporary pgTAP extension inside a rollback transaction. Catalog and migration-history state returned to the original values.
- After installation: **20/20 SQL assertions passed**, and passed again after policy installation and account acceptance. Fixtures and temporary pgTAP installation rolled back; pgTAP was not left installed.
- Postflight: exact RPC and private ledger exist; both registration history entries exist. The function is `SECURITY DEFINER` with empty fixed search path. Authenticated execute is allowed, anonymous execute is denied, and authenticated direct ledger read/insert are denied.
- Authoritative linked type output was fetched; only the exact `create_child_in_care_space` block was added to both generated type files. Existing unrelated contracts were preserved. RPC type block SHA-256: `802317e5799301452a763dcb1cc7cdb6a6f649cc0fba0c828c6d4d398d3886a9`.
- Backend TypeScript and four focused HTTP/auth/access suites (**21 tests**) passed. The restricted Windows sandbox initially prevented Vitest's temporary cache rename before any test ran; the same suites passed when rerun with that environment restriction lifted. Existing wider growth verification remains documented separately.

Live verification used the existing user-activated ngrok endpoint and the authenticated test account:

| Check | Result |
| --- | --- |
| Directory before create | HTTP 200; 10 profiles |
| Fictional additional-child create | HTTP 201; `add-child.v1` |
| Identical retry | HTTP 200; same child |
| Changed data with the same operation key | HTTP 409; `IDEMPOTENCY_CONFLICT` |
| Directory and persisted fields reload | HTTP 200; 11 profiles; created profile present exactly once; all checked fields match |
| New child authorization | All five required permissions resolve in the same family |
| New child context | HTTP 200 |
| New child's measurement history | HTTP 200; empty, without importing a sibling's measurements |

Exactly one fictional child was created. No credential, personal profile value or child identifier is retained in this report.

## Limits and recovery

The local Docker daemon remained unavailable; no local reset or database-lint result is claimed. Linked rollback transactions verified the SQL behavior without leaving fixtures. A rollback of registration should revoke execute on the exact RPC, preserving subsequently created child records and receipts. Do not delete a policy definition referenced by consent records or rewrite the applied migrations.

Mobile source fixes still require a new Android binary and native-device acceptance before the Play Store release can be declared corrected. No production backend deployment, store publication, commit or push was performed.
