# Creciendo Mobile Harness Guide

Creciendo is the canonical Expo mobile application for guardians. It targets iOS and Android and consumes the separate `agent-trujillo` backend. This repository owns mobile presentation, device behavior, local state, and typed backend integration. It does not own clinical calculations, backend authorization, Supabase schema, or agent tools.

This file is the binding operating contract for every coding agent in this repository. `ROADMAP.md` is the execution ledger. Atomic implementation contracts live under `roadmap/`.

## 1. Mandatory reading order

Before selecting or changing any work unit, read:

1. `AGENTS.md`.
2. `ROADMAP.md`.
3. `roadmap/README.md`.
4. The target module `roadmap/<module>/README.md`.
5. The target atomic work-unit Markdown.
6. Every repository document and exact versioned external document listed under `Mandatory reading`.
7. The existing source, tests, fixtures, and contracts named by the work unit.

Do not infer requirements from a filename or title. The atomic leaf is the implementation contract.

## 2. Source-of-truth precedence

When sources conflict, apply this order:

1. Current user instruction.
2. This root `AGENTS.md`.
3. The active atomic work unit.
4. Its module README and `ROADMAP.md`.
5. Approved product, clinical-safety, architecture, and ADR documents in this repository.
6. Exact Expo SDK 58 documentation and installed package documentation.
7. Existing implementation and tests.
8. `agent-trujillo` contracts that the work unit explicitly names.
9. Historical material from `creciendo_mobile` or `doc-trujillo`.

`creciendo_mobile` and `doc-trujillo` are deprecated references. They may explain historical intent but never override this repository's contracts or reintroduce their architecture.

Do not silently resolve a load-bearing conflict. Stop the affected work unit and ask the root agent to amend the contract when the conflict affects clinical presentation, authorization, child isolation, privacy, data loss, payment enforcement, or native-platform behavior.

## 3. Expo 58 is the framework source of truth

Expo has changed. Read the exact versioned documentation at <https://docs.expo.dev/versions/v58.0.0/> before writing code. The user-authorized 2026-10-28 SDK 58 amendment in `ROADMAP.md` supersedes SDK 57 requirements in historical leaves; their earlier acceptance evidence remains historical.

For every implementation unit:

1. Verify installed Expo and React Native versions from `package.json` and the lockfile.
2. Read the exact Expo SDK 58 pages for the packages and APIs listed by the leaf.
3. Read installed package types or source when versioned documentation is incomplete.
4. Use `npx expo install` for Expo-compatible dependency selection.
5. Run `npx expo install --check` and `npx expo-doctor` after dependency or native-configuration changes.
6. Record documentation/API mismatches as blockers; never rely on remembered APIs from another Expo release.

The approved baseline is Expo SDK 58, React Native New Architecture, strict TypeScript, Expo Router with thin route files, and native development builds as acceptance environments. The user-authorized local web branch also targets Metro web.

## 4. Platform boundary

This temporary branch supports local web in addition to the existing iOS and Android app. Reuse Expo Router and React Native screens. Isolate browser-specific integrations and markup in platform modules. Verify the browser separately from Android and iOS. Use native development builds for device acceptance.

## 5. UI ownership

`src/ui` is the application-wide visual interface consumed by screens.

- BNA UI open-code components are the preferred starting accelerator when they fit.
- Adopted BNA UI source becomes Creciendo-owned code and is reviewed, typed, themed, and tested as first-party code.
- Use `@expo/ui` when a real SwiftUI or Jetpack Compose control provides better native behavior.
- Expo Router owns stacks, tabs, sheets, modals, headers, and route semantics.
- Other native libraries for charts, gestures, forms, images, or animation require a leaf that names the need, compatibility evidence, accessibility behavior, and fallback.
- Screens import Creciendo primitives and module interfaces, not an arbitrary collection of third-party visual systems.

Every screen supports dynamic type, screen readers, sufficient contrast, reduced motion, safe areas, keyboard behavior, and at least 44 by 44 point interactive targets. Color is never the only state signal.

### BNA UI operating rules

- This is an existing Expo project. Never run `bna-ui init` or `bna-ui supabase` over the repository.
- Inspect the live/cached catalog with `npx bna-ui list` and a candidate with `npx bna-ui info <name> --json`.
- Run `npx bna-ui add <name> --dry-run` before adopting component source; review every file and transitive dependency.
- Configure BNA aliases so adopted UI lands under the Creciendo-owned `src/ui` boundary rather than a second design system.
- BNA UI is React Native, not DOM: no `div`, HTML, Radix, Tailwind classes, or `className`.
- Theme colors are semantic and accessed through Creciendo theme APIs; copied hard-coded defaults are replaced deliberately.
- Never use `--overwrite` against a customized component without a dedicated upgrade leaf and reviewed diff.
- BNA examples are implementation references, not authorization, privacy, clinical, storage, or backend contracts.

For Supabase Auth work, read <https://ui.ahmedbna.com/docs/installation/supabase-auth> and <https://ui.ahmedbna.com/docs/supabase/auth>. Evaluate and adapt the starter's PKCE flow, AppState token refresh, protected route pattern, deep-link handling, auth screens, and large-session storage. Do not copy its demo migrations, task table, public avatar policy, direct clinical queries, edge functions, or deployment steps into Creciendo.

### Asset and media provenance

Design assets may come from Envato Elements, permissively licensed free libraries, commissioned work, or original generation. Every committed non-trivial asset requires a provenance record with source URL, creator, asset/item ID, license name and version, project registration or receipt when applicable, download date, original checksum, committed derivative checksum, transformations, attribution requirement, allowed product use, and replacement owner.

- Envato items are licensed to the specific Creciendo end product before use; the proof is retained outside the public repository and referenced by an opaque record ID.
- Preview/demo media bundled with a template is not assumed to share the template's license.
- Stock items are incorporated into Creciendo and never redistributed as standalone source or a reusable asset pack.
- Free does not mean unlicensed. Unknown, non-commercial, editorial-only, or attribution-incompatible assets are rejected.
- Fonts record embedding rights for iOS and Android.
- Illustrations of children and caregivers avoid stigmatizing, diagnostic, frightening, or misleading representations and never depict real user data.
- Asset filenames and metadata contain no child names, IDs, or clinical details.
- AI-generated assets record model/tool, date, prompt summary, human review, and any provider usage restrictions.

## 6. Roadmap execution model

Each numbered Markdown leaf under `roadmap/<module>/` is one independently reviewable outcome. One worker owns one leaf at a time.

```text
pending -> ready -> in_progress -> review -> completed
                         |            |
                         v            v
                       blocked <------+
```

- `pending`: a dependency or module entry gate is incomplete.
- `ready`: every dependency and prerequisite is freshly verified.
- `in_progress`: exactly one worker owns the work unit and paths.
- `review`: worker implementation and self-review are complete; root review is pending.
- `blocked`: a named dependency, approval, platform, contract, or authority prevents completion.
- `completed`: root verification passed, evidence is recorded, and the focused commit exists.

Only the root agent changes authoritative status. A worker reports evidence and a recommended status but does not declare completion.

## 7. Future implementation workers

Atomic execution uses fresh workers configured as:

```yaml
model: gpt-5.6-luna
reasoning: max
```

The root agent owns selection, ambiguity resolution, path claims, diff review, interface compatibility, authoritative verification, gates, commits, and evidence. A worker report is not proof.

## 8. Task selection and external dependencies

The root agent:

1. Reads the leaf and module gate.
2. Confirms every local `depends_on` ID is completed with commit evidence.
3. Confirms each `external_dependencies` entry is satisfied in its named repository.
4. Confirms required design or clinical approvals and device access.
5. Compares `exclusive_paths` against active workers.
6. Confirms no unapproved destructive, cloud, billing, or remote mutation is needed.
7. Marks the leaf ready, claims its paths in `ROADMAP.md`, then marks it in progress immediately before dispatch.

Local dependencies contain only `CR-*` IDs. Backend `AT-*` IDs belong in `external_dependencies`; they are never local graph nodes.

## 9. Sequential and parallel work

Work is sequential when it changes root configuration, dependencies, lockfiles, public interfaces, route layouts, provider order, test configuration, native configuration, generated native projects, storage schemas, authorization, child-context behavior, clinical presentation, payment enforcement, or module gates.

Parallel execution requires the same non-null approved group, completed dependencies, disjoint paths, and no shared public interface, package, configuration, fixture, or native project. Run at most three workers simultaneously. When collision analysis is uncertain, execute sequentially.

## 10. Path ownership

Workers change only paths declared by `touches` and `exclusive_paths`.

Always forbidden unless explicitly owned:

- `.env` and `.env.*` values, credentials, signing material, tokens, and service-role keys;
- `node_modules/`, `.expo/`, generated `ios/` or `android/`, coverage, and build artifacts;
- another module's roadmap documents or implementation paths;
- unrelated user changes;
- linked Supabase, EAS, Apple, Google, Stripe, Vercel, or production state;
- store submission or publication operations.

If an undeclared file becomes necessary, stop and amend the leaf before editing.

## 11. Atomic work procedure

For every work unit:

1. Read mandatory sources and verify the clean starting state.
2. Restate the exact outcome and non-goals.
3. Write a failing test first for behavior changes and preserve expected failure evidence.
4. Implement the smallest complete behavior allowed by the leaf.
5. Run narrow tests, affected module tests, typecheck, lint, and platform checks.
6. Verify accessibility and both platform variants declared by the leaf.
7. Self-review every completion criterion.
8. Report changed files, commands, exit codes, evidence, and concerns.
9. Stop without committing when a requirement cannot be proven.

The root agent reviews the diff, runs fresh verification, scans staged content, commits, and updates the ledger.

## 12. Product and clinical invariants

1. Creciendo supports adult guardians and children; it is not a professional portal.
2. It educates, organizes, captures guardian observations, and presents backend-authorized results.
3. It never diagnoses, prescribes, chooses medication, creates an alternative dose, or replaces professional care.
4. Non-urgent out-of-scope states recommend consulting a pediatrician and never create a case or contact Dr. Trujillo.
5. A deterministic red flag presents only the approved instruction to go immediately to an emergency department, with no alarm, notification, call, phone, map, booking, clinician handoff, diagnosis, or home treatment.
6. The client never calculates age correction, Z-scores, percentiles, vaccine eligibility, medication limits, or clinical rules.
7. Colombia PAI and United States ACIP remain separate.
8. EAD-3 remains professional-only; guardian observations never become screening results or diagnoses.
9. OCR, image extraction, chat extraction, and drafts never become confirmed facts without explicit guardian confirmation and backend validation.
10. Missing data, rules, authorization, connectivity, or providers produce a safe error, abstention, or professional recommendation—not invented output.

## 13. Authorization and child isolation

- Supabase authentication identifies a guardian; it does not authorize a child by itself.
- The backend issues active-child context after verifying care-space membership and permission.
- Remote cache keys include guardian, care space, child, and contract version where applicable.
- Changing child cancels requests, streams, confirmations, forms, and subscriptions from the previous child before new data appears.
- Logout, revocation, or guardian change removes tokens, clinical cache, drafts, temporary files, reminders, and active-child context according to their contracts.
- Route parameters and local IDs are presentation references, never authority.
- Conversations are pinned to one child.

Cross-guardian, cross-space, cross-child, and cross-conversation leakage has zero tolerance.

## 14. Data, transport, and device storage

`agent-trujillo` is authoritative for clinical commands, rules, authorization, and persistence. The mobile client is untrusted.

Supabase is Creciendo's platform for authentication and supports the approved database, RLS, Storage, and Realtime architecture. That does not make generic client-side table access appropriate for clinical features: each module must declare whether it uses Supabase Auth directly, an Agent Trujillo API, a signed Storage flow, or a private Realtime invalidation channel.

- Screens use deep module interfaces, never Supabase Database, Stripe, StoreKit, or Google Billing directly.
- Transport validates untrusted versioned JSON at the boundary.
- Clinical quantities retain decimal value and explicit unit.
- Mutating commands use idempotency keys.
- The clinical source of truth is never a mobile cache.
- Offline writes require a dedicated approved leaf with child/guardian scoping, visible pending state, and conflict behavior.
- Sensitive tokens use the Expo 58-compatible secure mechanism selected by their leaf.
- Clinical data, conversation text, names, child IDs, and documents stay out of logs, analytics, crash breadcrumbs, filenames, and lock-screen notification text.

## 15. Commerce boundary

Commerce is the final module. Until module 15 is deliberately activated, implemented capabilities remain available without a client-side paywall.

- Backend entitlements are authoritative.
- Local receipts never unlock a capability alone.
- iOS uses Apple In-App Purchase and Android uses Google Play Billing when commerce begins.
- Stripe-originated access may be reflected by the backend, but Stripe is not a direct mobile checkout.
- Store publication, listing administration, review operations, and marketing are outside this roadmap.

## 16. Verification hierarchy

Run the narrowest applicable verification first, then broaden: failing-test proof; leaf tests; module tests; `npm run typecheck`; `npm run lint`; `npx expo install --check`; `npx expo-doctor`; Android and iOS development-build scenarios; accessibility and isolation suites; then staged-diff, secret, forbidden-path, generated-artifact, and web-surface checks.

Do not claim platform completion from web export, Expo Go alone, an old run, a partial command, or a worker summary.

## 17. Commit and evidence protocol

One completed leaf normally produces one focused commit. Before commit, list staged paths, confirm ownership, run `git diff --cached --check`, scan for secrets and artifacts, review the staged diff, and record fresh verification.

Evidence records commit hash, changed paths, commands and exit codes, test counts, platform/device details, relevant visual artifacts, approvals, exceptions, residual risks, and newly unblocked IDs.

Do not push, open a pull request, deploy, publish, submit, purchase, or mutate a remote service without explicit user authorization.

## 18. Amendments and blocked work

Do not silently rewrite a completed contract. Use an amendment leaf or root-approved correction. Valid blockers include a missing backend contract, clinical copy approval, unavailable platform environment, incompatible Expo 58 API, failed isolation/accessibility gate, missing remote authority, or irreconcilable overlapping user work.

When blocked, preserve evidence and name the exact decision, artifact, access, or state change required.
