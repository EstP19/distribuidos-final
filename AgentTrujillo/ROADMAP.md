# Agent Trujillo Execution Roadmap

This is the canonical execution ledger for Agent Trujillo. `AGENTS.md` defines how work is performed. `roadmap/README.md` defines the atomic document format. Each numbered module owns its detailed implementation work units.

## Product goal

Build a durable, child-isolated pediatric guidance backend on Eve that serves Creciendo, uses deterministic clinical engines, stores data in Supabase, uses Gemini through Google's direct API, and treats OpenRouter only as an evaluated fallback.

The agent educates and organizes. It never diagnoses, prescribes, selects medication, or replaces professional care. It recommends a pediatrician for non-urgent professional review. An urgent result only recommends going directly to the emergency department and triggers no other action.

## Verified prerequisites

The following foundation exists and is not module `00`:

- Supabase project reset to the clean pediatric schema on 2026-08-14.
- Three forward migrations applied.
- Fifty-six public product tables with RLS and `FORCE RLS` documented.
- Five private Storage buckets documented.
- pgvector enabled.
- Legacy migrations quarantined under `supabase/legacy-reference/`.
- Eve `0.27.13`, Node.js `24.x`, AI SDK, Zod, and strict TypeScript installed.
- Current scaffold passes typecheck and build.

These facts do not close pending behavioral gates. Local schema parity, generated types, negative RLS testing, session ownership, idempotency gaps, vector scope hardening, and Realtime hardening remain explicit module `02` work.

## Current roadmap state

- Growth chart display amendment (2026-10-29): the user supplied the intended chart layout and requires light/dark appearance with actual data. Root owns additive optional display metadata in `src/channels/creciendo/{governed-growth-summary.ts,routes/anthropometry.ts}`, their existing tests and `docs/contracts/creciendo-anthropometry-v1.md`. Reuse the unchanged approved AgeEngine and existing dataset age-month conversion to expose current completed months and per-measurement age coordinates, plus already-approved package copy. Preserve v1 compatibility, package/algorithm hashes, country/sex/permission gating, and no child/guardian authority fields. No new reference-band algorithm, dataset, percentile classification, approval or source activation is authorized by a screenshot. Only governed backend reference-series data may create an OMS comparison band. Deployment of the necessary backward-compatible growth presentation correction follows the already authorized PR/main/Dokploy process after fresh verification; no further migrations or access changes.

- Production growth deployment authorization (2026-10-29): after reviewing the same-account discrepancy (production: one history record / zero evaluated points; corrected local backend: seven / five), the user explicitly authorized publishing the verified growth compatibility correction via a PR to main and deploying `https://agent.creciendo.com.co`. Root owns a focused branch/PR containing only the three growth implementation files, their three tests and the growth verification evidence, followed by the existing CI/GHCR/Dokploy pipeline and authenticated production replay/read verification. Preserve unrelated registration migrations/type changes and user work. No new database mutations, permission repair, package activation, proxy changes or store rollout are authorized by this deployment decision. Fresh affected backend evidence: 63 suites / 437 passing tests, one existing skip; TypeScript/build pass. Deployment completion remains pending observable CI and production evidence.

- Linked child-registration verification (2026-10-29): installed only `20260902090000`, `20261029190000` and the separately user-approved Colombia policy definition `20261029200000`, with exact history reconciliation. The 20 transactional SQL assertions passed before installation, after installation and after policy/consent setup; rollback removed all SQL fixtures and temporary pgTAP. Postflight verifies fixed search path, authenticated-only RPC execution and no direct private-ledger grants. Authoritative linked RPC types were merged additively. Fresh TypeScript and four focused suites / 21 tests pass. With the supplied account through the user-activated ngrok tunnel, a single fictional child was created (201), reloaded with matching fields (200; directory 10 to 11), replayed without duplication (200), and a changed replay was rejected (409). All five permissions, child context and isolated empty history passed. The separately authorized account acceptance and published-policy metadata resolved `CONSENT_REQUIRED`. Evidence: `docs/verification/2026-10-29-child-registration.md`. Native-device acceptance and a new Android binary remain pending; no store publication, production backend deployment, commit or push is claimed.

- Privacy prerequisite follow-up (2026-10-29): after the registration migration was applied, authenticated create returned `CONSENT_REQUIRED`. Read-only catalog checks found zero privacy definitions and zero consent records for the test account. The user explicitly approved registering `https://www.creciendo.com.co/legal/privacidad` as the Colombia policy and accepting it only for this test account. Root additionally owns `supabase/migrations/20261029200000_colombia_privacy_definition.sql` and `scripts/diagnostics/child-registration-consent.mjs` to install the exact published policy metadata/hash, record one explicitly authorized account-level acceptance in the existing owned family, and verify the guardian command. No development consent fixture may be promoted; no other account decision may be changed. The published policy states effective date 2026-09-24. The script must verify exact project and downloaded document hash, refuse differing existing definitions/decisions, and keep all account identifiers out of output and source files.

- The authorized migration application also owns additive refresh of `agent/lib/supabase/database.types.ts` and `src/persistence/supabase/database.types.ts` for the newly installed RPC. Fetch authoritative linked type output and merge only this exact function, retaining unrelated pending local contracts. The diagnostic script may run post-application rollback tests and compare the generated RPC projection with the linked output.

- Explicit linked authorization (2026-10-29): the user approved applying the prepared child-registration migration to Supabase and verifying registration with the supplied test account. Root may run rollback-only SQL fixtures, apply only the reviewed additional-child schema, reconcile its exact migration history, refresh its PostgREST schema cache and create a bounded fictional child through the authenticated HTTP API. Existing children, grants and consent choices must not be repaired or altered. Root additionally owns `scripts/diagnostics/child-registration-migration.mjs` for allowlisted preflight/dry-run/application/postflight modes with credential-free output. Store publication, production backend deployment, unrelated migrations and destructive data operations remain outside this authorization.

- Growth compatibility correction verification (2026-10-29): local code/build and 63 backend suites (437 passed tests; one pre-existing skip) pass. User-authorized authenticated test created exactly one fictional measurement, reloaded it and confirmed idempotent replay without duplication. After the citation fix/rebuild, the existing user-activated ngrok endpoint returns seven history records and five governed chart points for a currently authorized test profile. See `docs/verification/2026-10-29-growth-compatibility.md`. No production deployment or schema mutation was needed for growth; the separate additional-child installation is recorded above.

- Child-registration follow-up (2026-10-29): root owns `supabase/migrations/20261029190000_child_registration_atomic_rpc.sql`, `supabase/tests/057_child_registration_atomic_rpc.test.sql`, `tests/persistence/child-registration-migration.test.ts` and `docs/verification/2026-10-29-child-registration.md` for the missing atomic additional-child RPC. The older migration is preserved. The forward migration fixes ambiguous output-column references, rechecks current owner membership before replay as well as create, binds current privacy consent, and keeps grants minimal. The original preparation-only restriction was superseded by the explicit linked and privacy authorizations recorded above. Existing access repair, deletion, store publication and production deployment remain outside scope.

- Authenticated follow-up (2026-10-29): the user supplied a test account and explicitly authorized a fictional measurement. A real create/reload/replay succeeded (one row created, stable idempotent replay). The governed chart still emitted no points because its citation reference used `:` while the shared citation boundary accepts only letters, digits, dots, underscores, and hyphens. Root additionally claims `src/channels/creciendo/governed-growth-summary.ts` and `tests/channels/creciendo/governed-growth-summary.test.ts` for a reference-code formatting correction and real engine/citation/response regressions. Exact package bytes, digests, approvals, algorithms, access policy, and clinical copy remain unchanged. The user activated the pre-existing ngrok tunnel; local authenticated checks are authorized. No credential, child identifier/name, or measurement value is recorded in the evidence.

- The 2026-10-29 correction also fixes the already-owned route's Z-score decimal validation: the previous unsigned schema rejects a valid negative backend result with HTTP 503. Reproduced by a failing route regression. Accept the signed decimal already supported by the mobile contract; measurement values and percentiles remain unsigned. No calculation or interpretation changes.

- Root correction (2026-10-29): read-only catalog checks on the expected linked project found no source-note column/RPC and none of migrations `20260830110000`, `20260901090000`, `20260901091000`. Aggregate inspection also found confirmed historical measurements without input fingerprints or decimal lexemes, which the current history reader silently discards. Root owns the already-claimed anthropometry persistence/route/test paths plus `docs/verification/2026-10-29-growth-compatibility.md` to use the existing atomic RPC for commands without notes and read confirmed historical facts with their stored numeric value cast to text. Missing methods remain `unknown`; no fingerprint, note, clinical value, or approval is fabricated. The same adapter feeds the existing governed summary engine. Preserve request JWT, RLS, child/care-space filters, confirmation, and idempotency. Requests containing notes still require the note RPC and must fail without discarding the note. This is a local compatibility correction; deployment and remote migrations remain pending explicit authorization.

- Root-authorized growth persistence investigation (2026-10-28): the user reports that Creciendo cannot save measurements. Local captured traffic confirms authenticated child context succeeds and measurement create returns HTTP 503 `PERSISTENCE_UNAVAILABLE`; history succeeds with zero records. Root owns `src/channels/creciendo/anthropometry-persistence.ts`, `src/channels/creciendo/routes/anthropometry.ts`, and their existing tests to add bounded SQLSTATE/PostgREST failure diagnostics without raw messages, inputs, credentials, or clinical values. Local code only; linked Supabase, schema/grants, production, clinical rules, and remote replay remain untouched. Any actual persistence correction will be claimed before editing.

- Root-directed deployment preparation (2026-10-14): the user selected Dokploy,
  deployment from `main` after their pull request, and
  `https://agent.creciendo.com.co`. Root owns `.github/workflows/dokploy.yml`,
  `Dockerfile`, `.dockerignore`, `.gitattributes`, `scripts/ci/deploy-dokploy.mjs`,
  `scripts/ci/smoke-backend.mjs`, `tests/ci/dokploy.test.ts`, and
  `docs/operations/dokploy.md`. This is an explicitly authorized alternative to
  the pending Vercel topology; it does not complete Module 15 readiness. The
  same preparation restores existing approved permanent-instruction clauses in
  `agent/instructions.md` after fresh contract tests exposed missing
  jurisdiction, deterministic-calculation and insufficient-data boundaries.
  Root also owns `tests/channels/creciendo/channel-shell.test.ts` to reconcile
  stale skeleton assertions with the already-composed authenticated channel
  and its current CORS headers; no runtime route or
  authorization behavior changes as part of this test correction.
  Follow-up on 2026-10-16: PR #14 is merged into main at `37af884`.
  Actions run `38810287099` passed all verification steps, including the Docker
  build and container smoke. The deployment job failed at its webhook with
  HTTP 301; public smoke was skipped. Root updates the operations guide with
  production environment values, signing-key/KID setup, the current production
  growth-summary limitation, and webhook troubleshooting. Runtime deployment
  remains pending Dokploy configuration and successful public smoke.
  The user then clarified that the server must pull a prebuilt image from
  GHCR. Root owns the existing deployment files and adjusts the workflow to
  build and smoke the release image on GitHub, publish private GHCR tags
  `sha-<commit>` and `main` with the job-scoped GITHUB_TOKEN, and send a registry
  webhook after publishing. Dokploy uses the Docker provider rather than a
  server-side source build. Its private-image read credential and public smoke
  remain external prerequisites; no clinical readiness status changes.

- Documentation design: `completed` at commit `08ed71a`.
- Documentation implementation plan: `completed` at commit `2ba542b`.
- Atomic roadmap authoring: modules `01` through `15` completed and cross-module verification passed; see [verification evidence](docs/verification/2026-08-16-agent-roadmap.md).
- Product implementation: modules `01` through `04` and `06` through `09` remain completed with fresh runtime and Cloud evidence. Module `05` root-authorized amendment `AT-05-17` is in progress to activate exact growth packages locally without remote mutation. Module `07` exact minimal formularies were released in `54e615c`; conveyed approval is recorded without a personal signature.
- Module 08 is **17/17 completed with 0 pending leaves**. Final boundary evidence is recorded at implementation commit `145b3b0` and `docs/verification/nutrition-development.md`.
- Module 09 is **21/21 completed with 0 pending leaves**. Final isolation evidence is recorded at implementation commit `debbfcf` and `docs/verification/memory-documents.md`.
- Module 10 execution uses the root-authorized 2026-08-23 contract reconciliation: Eve `0.27.13` supersedes its historical `0.27.1` references, and only `AT-13-01` may execute early after verified `AT-03-11` to supply the provider-neutral catalog required by `AT-10-02`. The rest of Module 13 remains pending behind its general entry gate.
- Module 10 is **33/33 completed with 0 pending leaves**. `AT-10-01` closed at `13ef49f`; `AT-10-02` at `f0ce01a`; `AT-10-03` at `73ad42a`; `AT-10-04` at `296fad3`; `AT-10-05` at `114b0c6`; `AT-10-06` at `783fc32`; `AT-10-07` at `4af8b5d`; `AT-10-08` at `ae6988c`; `AT-10-09` at `71c8aeb` plus trusted/mobile compatibility correction `9271b9e`; `AT-10-10` at `9e3943f`; `AT-10-11` at `b1bce0e`; `AT-10-12` at `3c4f46d`; `AT-10-13` at `84178dd`; `AT-10-14` at `1dc2dd4`; `AT-10-15` at `9f10223`; `AT-10-16` at `c7b9cbe`; `AT-10-17` at `39fa910`; `AT-10-18` at `6e70693`; `AT-10-19` at `7ac4682`; `AT-10-20` at `75b5f4d`; `AT-10-21` at `d34b07f`; `AT-10-22` at `a2a2e19`; `AT-10-23` at `7bed230`; `AT-10-24` at `1b53e5e`; `AT-10-25` at `5c06e75`; `AT-10-26` at `311dc62`; `AT-10-27` at `1020998`; `AT-10-28` at `6a99955`; `AT-10-29` at `cb1d5c8`; `AT-10-30` at `722afa9`; `AT-10-31` at `d9fb08a`; `AT-10-32` at `6bd8663`; and `AT-10-33` at `ca418b1`, after the Eve-supported runtime-helper correction in `2ada844`, the explicit replay-fingerprint amendments `43639a7`/`acdeadc`, the safe-error/audit amendment `a01db90`, the discovery-identity correction `d5ff6e1`, and the final independent-review amendment `bc41c61`.
- Module 11's original **18/18 leaves are completed** and root-authorized amendment `AT-11-19` is completed at commits `1bd86c1`, `79ff14e`, and `b3037df`; the original internal-channel/discovery evidence remains recorded in `docs/verification/creciendo-channel.md`. `/creciendo/v1` is the sole public product transport, while `/eve/v1` is fail-closed in preview/production and limited to local loopback operations in development/test.
- The early `AT-13-01` exception is completed at `eb82958` with a provider-neutral, synthetic-test-only catalog. It unblocks `AT-10-02`; all other Module 13 leaves remain pending behind the general Module 13 entry gate.

## Module ledger

| Module | Purpose | Documentation | Product implementation | Exit gate | Index |
|---|---|---:|---:|---|---|
| 01 | Runtime and harness | completed | completed | Safe Eve surface with Gemini baseline and discovery gate | [Module 01](roadmap/01-runtime-and-harness/README.md) |
| 02 | Access and session isolation | completed | completed | Zero cross-space, cross-child, and cross-session access | [Module 02](roadmap/02-access-and-session-isolation/README.md) |
| 03 | Clinical governance | completed | completed | Only approved, versioned, checksum-matching packages resolve | [Module 03](roadmap/03-clinical-governance/README.md) |
| 04 | Safety and emergency boundary | completed | completed | Critical red flags bypass the LLM and emit approved emergency-only copy | [Module 04](roadmap/04-safety-and-emergency-boundary/README.md) |
| 05 | Anthropometry and growth | completed | in_progress | Reproducible age, Z-score, percentile, and growth-series results | [Module 05](roadmap/05-anthropometry-and-growth/README.md) |
| 06 | Immunization | completed | completed | PAI and ACIP evaluations are separate, reproducible, and source-traceable | [Module 06](roadmap/06-immunization/README.md) |
| 07 | Medication and adherence | completed | completed | Declared-dose validation is conservative and plans/intakes are idempotent | [Module 07](roadmap/07-medication-and-adherence/README.md) |
| 08 | Nutrition and development | completed | completed | Guidance stays educational and EAD-3 remains professional-only | [Module 08](roadmap/08-nutrition-and-development/README.md) |
| 09 | Clinical memory and documents | completed | completed | Retrieval and Storage remain private and child-scoped | [Module 09](roadmap/09-clinical-memory-and-documents/README.md) |
| 10 | Eve tools and presenters | completed | completed | Every tool is typed, scoped, policy-gated, idempotent, and safely rendered | [Module 10](roadmap/10-eve-tools-and-presenters/README.md) |
| 11 | Creciendo channel and streaming | completed | completed | Authenticated NDJSON resumes without leaks or duplicate effects | [Module 11](roadmap/11-creciendo-channel-and-streaming/README.md) |
| 12 | Persistence, workflows, and Realtime | completed | pending | Replays converge and Realtime emits invalidations only | [Module 12](roadmap/12-persistence-workflows-and-realtime/README.md) |
| 13 | Commerce and entitlements | completed | pending | Verified event ledger converges to provider-neutral entitlements | [Module 13](roadmap/13-commerce-and-entitlements/README.md) |
| 14 | Model fallback, observability, and evals | completed | pending | Fallback parity and privacy gates have zero critical failures | [Module 14](roadmap/14-model-fallback-observability-and-evals/README.md) |
| 15 | Deployment and production | completed | pending | Colombia rollout, rollback, security, clinical, and operational gates pass | [Module 15](roadmap/15-deployment-and-production/README.md) |

Modules are ordered by their load-bearing dependencies. Leaves inside a module may declare safe parallel groups after their shared contracts are complete.

## Ready queue

`AT-05-17` is in progress under root ownership. It depends only on completed `AT-03-12`, `AT-05-15`, `AT-05-16`, and `AT-11-19`, with committed Creciendo anthropometry transport prerequisite `5c7c655`. It owns local canonical package artifacts, data-only migration `20260902110000`, pgTAP fixture `048`, governed provider/builder integration, and LF fixture closure. No linked Supabase mutation, Storage upload, deployment, production activation, or US market activation is authorized.

Module 11's original 18/18 leaves remain completed. `AT-11-18` closed at implementation commit `3a0b152`: the standard Eve route family is production/preview fail-closed, local loopback operations remain available, and exact Module 11 discovery plus the tool-contract gate pass. Root-authorized amendment `AT-11-19` is completed at `b3037df` after the atomic onboarding implementation and extended birth-field corrections; its migration has not been applied to Cloud or production. The full backend suite retains two Windows checkout line-ending assertions as a portability follow-up. `AT-12-01` is now eligible for dependency review; no Module 12 implementation has started.

Root-authorized Module 11 reconciliation (2026-08-24): Eve 0.27.13 is binding; `/creciendo/v1` is the sole five-route public family; the linked Cloud source is `CreciendoApp` (`yapjiinrjsrothzgzxsv`) with verified head `20260823230000`; AT-11-10 owns forward migration `20260824100000`, free pgTAP ID `038`, and authoritative generated target `agent/lib/supabase/database.types.ts`; AT-11-18 modifies the existing internal channel. Only the reviewed AT-11-10 forward migration is authorized for remote application after dry-run and Cloud safety review. Conservative clinical approval for the seven marked Module 11 leaves is recorded as unsigned product-owner conveyance without clinician identity or signature attribution.

Module 11 filesystem-first composition amendment (2026-08-24): installed Eve discovers the default `agent/channels/creciendo.ts` export, not standalone `src/` route files. The sequential auth/route leaves additionally own that composition path, AT-11-15 additionally owns the existing stream route/test for revocation integration, AT-11-17 owns additive eval dispatch, and AT-11-18 owns final Creciendo/Eve channel plus Module 11 discovery fixture/verifier closure. This path amendment is required to make the five declared routes executable; it adds no route, permission, database change, remote effect, or concurrent ownership.

Module 11 session-materialization/idempotency amendment (2026-08-24): Eve 0.27.13 exposes no empty-session creation API, so AT-11-05 creates only the durable owned product-session shell and AT-11-06 materializes/binds Eve after the first message passes synchronous safety. The historical Cloud RPC also lacks cross-instance create idempotency; AT-11-05 stores scoped hash-only bindings and AT-11-10's sole authorized forward migration makes the same RPC signature converge atomically before release. This correction prevents a fabricated pre-safety model turn and duplicate cross-instance session effects without adding routes, raw credentials/authority, service-role request handling, public grants or another migration.

Module 11 message-command ordering amendment (2026-08-24): the historical Cloud schema permits guardian message reads but has no authenticated atomic writer for the AT-11-06 command/event contract. AT-11-06 owns a strict fail-closed request-scoped port and all pre-persistence authorization/safety behavior; AT-11-10's sole forward migration installs its authenticated RPC together with the immutable event ledger. Identical requests converge, conflicting replays fail, and an urgent command records exactly one terminal event without Eve/model/tools. The final channel remains gated on linked Cloud application and tests; no direct guardian insert, service-role request path, second migration or broader grant is introduced.

Module 11 stream-negotiation compatibility amendment (2026-08-24): `AT-11-07` negotiates its GET transport with bounded channel/event version headers, so it additionally owns the completed channel-shell CORS regression test and additive allow/expose entries for those exact headers. This is required for Expo web to send the same versioned request already required of native clients; it changes no public route, credential transport, child/session authority, command schema, database state or clinical behavior.

Module 11 live-revocation composition amendment (2026-08-24): Eve 0.27.13 exposes exact session cancellation only through the filesystem-discovered channel route helpers. `AT-11-15` therefore additionally owns `agent/channels/creciendo.ts` only to inject a callback that verifies and requests cancellation of the already bound Eve session after the stream guard denies access. Byte suppression does not depend on cancellation success; no client input, public Eve route, owner/session authority, schema, remote mutation or success claim is added.

Module 11 mobile-fixture amendment (2026-08-24): the AT-11-16 signed-upload fixture sentence conflicts with the frozen exact v1 event union and the product-owner-mandated five-route-only surface. AT-11-16 will not invent an upload field, event or route and additionally owns `tests/channels/creciendo/mobile-contract-fixtures.test.ts` to validate every golden line, public route/version and closed widget identifier against runtime sources. This adds no public capability, authority, schema, database or remote effect.

Module 11 mobile-transport prose amendment (2026-08-24): `docs/integration/mobile-contract.md` predates the completed v1 request schemas and incorrectly says every request sends `X-Child-Context` and idempotency only as a header. AT-11-16 additionally owns that document solely to record the already completed exact transport: session-create JSON carries `childContextToken`; message/cancel JSON and GET stream header carry continuation tokens; command JSON carries `idempotencyKey`. CORS allow-list entries do not grant authority. No runtime contract, schema, route, database or remote state changes.

Root-authorized onboarding bootstrap amendment (2026-08-29): `AT-11-19` adds the strict `onboarding.v1` `POST /creciendo/v1/onboarding` route, its authenticated JWT-derived guardian boundary, and the forward-only `20260829100000_onboarding_bootstrap.sql` migration. The transaction creates the initial care space, owner membership, child, explicit child access, guardian-declared allergy observations and privacy consent; a private hash-only ledger plus per-guardian advisory lock makes retries deterministic under concurrency. Active consent definitions remain a prerequisite; no legal content is invented. The amendment updates the exact discovery fixture and mobile integration contract, and authorizes no linked Cloud, production, deployment or destructive operation.

Module 12 projection-runner path amendment (2026-08-29): `AT-12-05` requires an exported `runProjectionBatch` interface, but its original frontmatter omitted the runner and its test from `touches`/`exclusive_paths`; it also named a generated-types path not used by this repository. The leaf now owns `src/projections/projection-runner.ts`, its focused test, and the existing generator target `agent/lib/supabase/database.types.ts`. This is an ownership/path correction only; it adds no public route, authority, clinical behavior, remote migration, or remote data mutation.

Module 12 private Realtime path amendment (2026-08-29): `AT-12-15` originally named a historical migration timestamp, occupied SQL test number `037`, and a stale generated-types path. It now owns the next forward migration `20260829120000_private_realtime_invalidations.sql`, free SQL test `047`, the existing generator target, and the necessary update to the publication regression `050` so it expects exactly one safe public invalidation relation. `AT-12-15` closed at `5788793`; `AT-12-16` closed at `0f33f88`; `AT-12-17` closed at `fe977b3`. This is an additive local-schema and typed transaction-boundary correction; no remote mutation, clinical payload, client write, or urgent notification is authorized.

Root replay-receipt amendment for `AT-10-14`: the medication Cloud RPCs already return a durable `created`/`idempotent_replay` outcome, but the verified repository/application adapters discarded it. The leaf now owns only the exact additive port, plan-service, schedule-service, repository and regression-test paths required to propagate that existing receipt into `withToolIdempotency`. No database/API/schema/clinical rule changes or remote effects are authorized, and all existing record-only service methods remain compatible.

Root correction before `AT-10-09`: Eve's public tool context requires one shared fail-closed factory bridge to the branded request-scoped context, and branded safe errors must survive the idempotency wrapper. `AT-10-09` owns the explicitly added bridge/idempotency integration paths; no model authority, credential, per-user global state or new clinical behavior is authorized.

Fresh Eve `0.27.13` discovery correction for `AT-10-09`: the implementation path uses `agent/tools/get_growth_summary.ts` so filesystem-derived identity is exactly `get_growth_summary`; the earlier hyphenated path produced the non-contractual name `get-growth-summary`. Schema, policy and clinical behavior are unchanged.

Module-wide Eve discovery path correction: the same verified Eve `0.27.13` filesystem rule applies to all remaining authored Module 10 tools. Their frontmatter `touches` and `exclusive_paths` use underscore filenames matching the current user-authorized exact thirteen-tool surface; roadmap/test document filenames remain hyphenated. This is a path/ownership amendment only and changes no schema, policy, clinical behavior or dependency.

Root final-gate amendment for `AT-10-33`: the user-required `npm run eval -- tool-contracts` entry is absent and the existing discovery command still compares against the preserved Module 01 zero-tool fixture. AT-10-33 additionally owns only `package.json`, `scripts/verify-eve-discovery.mjs`, `tests/runtime/eve-discovery.test.ts`, and a new `tests/fixtures/runtime/eve-info-module-10.json` so the final commands can prove the current exact surface. The Module 01 fixture remains unchanged; no package dependency, runtime route, provider, clinical behavior or remote state is authorized.

AT-10-33 review amendment: independent Standards/Spec review rejected the first source-string eval and its constant leakage result, and identified host-clock use in the otherwise pure guardian-confirmation presenter. AT-10-33 now also owns only `src/presentation/guardian-confirmation.ts`, its focused test, and the Module 10 README exit-gate sentence. The corrected eval must derive leakage/prohibited findings from behavioral tests, captured-output scans and strict runtime data, compare two internal runs, and expose only bounded failure codes; the presenter receives an explicit trusted instant. Approval semantics, clinical wording, widget version, tool behavior and remote state remain unchanged.

Post-closure Module 11/`AT-10-21` compatibility correction for `AT-10-09`: the full Eve result must be strict trusted mobile data with bounded standard/version/reference provenance, and `toModelOutput` must separately emit the smaller `get_growth_summary.model.v1` projection. The correction changes no clinical value, calculation, authority, effect or wording and is confined to the completed leaf's owned tool/test paths.

## Active workers

- Root: `AT-05-17` is in progress on the exact paths declared by its leaf. Existing local anthropometry, source-governance, and Creciendo composition changes are preserved and may be integrated only where the leaf explicitly owns them. Migration `20260902100000` and the in-review `AT-11-20` paths remain outside this work.
- Root: `AT-12-17` is completed; `AT-12-12` remains pending on `AT-13-08`, `AT-12-14` remains pending on `AT-13-11`, and `AT-12-18` cannot start until those prerequisites and the completed workflow leaves are freshly reviewed. `AT-12-15` closed at `5788793`, `AT-12-16` at `0f33f88`, and `AT-12-17` at `fe977b3`. `AT-12-01` closed at `84ae407`, `AT-12-02` at `8301bc7`, `AT-12-03` at `9212d4e`, `AT-12-04` at `b30b5af`, and `AT-12-05` at `cd23928` plus runner `1be6240`. The pinned Workflow DevKit dependency is `workflow@4.8.5`.


Cloud-only execution override (2026-08-23): by explicit current user instruction, Module 09 uses the verified linked Supabase Cloud project as its only database source of truth. Local reset/test availability or drift is not an execution gate. Database leaves must verify exact project identity, migration impact, recoverability, generated linked types, and rollback-safe Cloud tests before any remote mutation.

Delegated implementation leaves use GPT-5.6 Luna with reasoning `max`. The initial Module 10 instruction required direct root execution; the user's later explicit amendment authorized subagents only for genuinely parallel leaves. `AT-10-12` and `AT-10-13` used Luna/max on disjoint paths while the root retained all review, gate, commit and evidence authority. Sequential presenters remain root-owned one at a time.

## Blockers

| Blocker | Affected units | Resolution authority | State |
|---|---|---|---|
| OpenRouter has no parity evidence | Fallback activation | Module 14 evidence and user-approved rollout | Expected future gate |
| United States production activation is not approved | Module 15 US activation | Clinical, legal, provider, and release evidence | Expected future gate |
| Cloud has no authorized clinical-memory candidate capture RPC or request-scoped adapter | `AT-09-04`, `AT-09-05`, and dependent Module 09 leaves | `AT-09-04A` forward amendment with Cloud migration/test/types/adapter evidence | Resolved by commit `17940ef` and linked Cloud evidence 2026-08-23 |
| Cloud has no authorized memory decision/revocation RPC or request-scoped adapter | `AT-09-05`, `AT-09-07`, `AT-09-10`, and dependent leaves | `AT-09-05A` forward amendment with Cloud migration/test/types/adapter/outbox evidence | Resolved by commit `d053064` and linked Cloud evidence 2026-08-23 |

Expected future gates are not roadmap defects. Their work units define safe `RULE_UNAVAILABLE`, disabled, or blocked behavior until evidence exists.

## Global release gates

No production release proceeds unless all applicable checks pass:

1. Typecheck and build.
2. Eve discovery contains only intended tools, skills, channels, schedules, hooks, and subagents.
3. Negative RLS, Storage, vector, and session-ownership matrices.
4. Critical red-flag and clinical-boundary evals.
5. Tool authorization, approval, and idempotency replay tests.
6. Creciendo stream, reconnect, cancellation, and revocation contract tests.
7. Gemini primary evaluation and any enabled fallback parity gate.
8. PHI/PII, reasoning, prompt, secret, and tool-payload redaction checks.
9. Workflow, webhook, projection, and Realtime convergence tests.
10. Preview smoke test, backup/restore rehearsal, rollback evidence, and controlled rollout approval.

## Evidence format

Every completed leaf records:

- implementation commit;
- exact files changed;
- verification commands and exit codes;
- test/eval counts and artifact paths;
- clinical approval evidence when required;
- accepted exceptions and residual risks;
- newly unblocked work-unit IDs.

Module completion requires all leaves completed and the module exit gate freshly verified. Documentation completion never implies product implementation completion.

## Non-negotiable boundaries

- No diagnosis or prescription.
- No model-generated clinical calculations.
- No cross-child or cross-care-space data access.
- No model-selected authority fields.
- No clinician operations or hidden case escalation.
- Urgent response means emergency-department recommendation only.
- No fallback or feature flag bypasses safety, authorization, or entitlement truth.
- No raw clinical content, prompts, reasoning, or secrets in telemetry.
- No remote mutation, deployment, push, or package activation without explicit authority.

### Production growth correction — 2026-10-16

User authorizes backend percentiles and production release preparation. Root continues AT-05-17, owns growth-package-provider.ts, governed-growth-summary.ts, anthropometry-persistence.ts, clinical-package-repository.ts and exports of existing governance predicates in package-resolver.ts. Bundled canonical artifacts remain byte-exact and read-only. Request-scoped governance reads must resolve the active release and its exact approval before computation; no service-role patient access, DEV_ONLY production switch, new clinical approval or changed clinical algorithm. Existing authoritative engine and datasets are unchanged. Tests are not run under the current task instruction; TypeScript compilation is checked. Remote package activation must be inspected before any mutation.
The same root correction owns Dockerfile and the WHO/CDC dataset and package artifact loaders for explicit bundled runtime assets. It preserves all approved bytes, hashes, equations, clinical copy and canonical JSON. Production loading uses fixed repository paths included in the image; it grants no filesystem paths from requests.
Root also owns the forward-only 20261016233000 CO-only production activation. It reuses the exact prior conveyed approval and package digest, activates at the actual execution time and leaves US inactive. Production inspection found eight WHO sources reviewed and zero growth packages/algorithms.
2026-10-16 production result: Supabase yapjiinrjsrothzgzxsv CO artifact uploaded privately and downloaded with exact SHA-256; CO release readback active. No US growth release activated. Backend TypeScript and eve build passed; no tests run. Mobile build 7 queued on EAS. HTTPS is separately blocked by Docker 29 API compatibility in the shared Traefik proxy and unavailable Dokploy SSH; user will execute inspection commands.

- Onboarding birth metadata amendment (2026-10-29): the user requests editable family/preferred names and birth length/head circumference alongside weight. Root owns src/channels/creciendo/{onboarding-contract,add-child-contract}.ts, routes/{onboarding,add-child}.ts and tests; new forward migration supabase/migrations/20261029210000_onboarding_birth_dimensions.sql and scoped SQL tests. Add optional birthLengthCm/birthHeadCircumferenceCm metadata in cm with generic finite decimal/storage validation, keeping unknowns null and preserving existing RPC signatures via new atomic wrapper RPCs. Do not invent measurement dates/device methods, clinical thresholds or extra anthropometry facts. Root may prepare and test locally; linked migration/deployment still requires the separately reviewed authority in AGENTS.md. Account-deletion diagnosis found no implemented delete_user_account RPC in repository migrations and a mobile false-success/direct-delete fallback; no real account deletion is authorized for testing.

- Staged account-deletion policy approved by the user (2026-10-29): begin by revoking accesses, then remove chats, and finally exclusive child data, periodically in bounded batches to control costs. Preserve children with another active tutor. Root owns an authenticated self-service deletion request, durable private job/manifest and leases, bounded idempotent cleanup worker and periodic schedule, current-actor access denial and accurate mobile queued/completed states. No LLM calls, no single giant client cascade, no user-controlled foreign scope and no real production/test-account deletion as a test. Local preparation/testing is authorized; new linked schema/RLS and backend deployment must be concretely reviewed before separate authorization. Default periodic policy is hourly with bounded rows/objects per execution and retry after failure; never report data fully deleted while a request is queued.
- 2026-10-29 lifecycle implementation continuation: source lives in `.worktrees/growth-production-fix` on `fix/onboarding-account-lifecycle`. Birth metadata and mobile fields have local verification (289 mobile suites/964 tests; 47 backend suites/390 passed, one skipped; typecheck/build/discovery and synthetic SQL assertions). Deletion queues revoke product access, process hourly bounded batches, preserve shared/future-grant children and confirmed facts, and minimize scoped audit/billing links. Production activation remains blocked until a proven adapter erases Eve/Workflow durable chat copies; provider_hold never claims completion. No linked mutation, push/deploy, new binary, or actual account deletion was performed. Preserve the worktree WIP and its contract/evidence; do not infer production readiness from the test counts.

### Verificación de la demo web local

La rama temporal prepara mediciones sintéticas, habilita la lectura de publicaciones PAI y crecimiento para la cuenta local y verifica el enlace firmado de un PNG de prueba. La proyección de vacunas compara fechas por edad con el paquete básico aprobado de Colombia y requiere un historial sintético vacío. La validación del PNG de prueba queda fuera del transporte de cargas regulares.

### Separación local de API y agente

En la rama temporal, Docker Compose separa la API de las operaciones de chat de Eve y mantiene dos réplicas por servicio. La autenticación pública se conserva en el canal. El tráfico de chat requiere autenticación interna adicional y las réplicas de Agent conservan su estado por separado.
