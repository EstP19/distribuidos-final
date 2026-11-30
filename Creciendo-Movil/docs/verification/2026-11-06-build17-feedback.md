# Native feedback after private build17 — 2026-11-06

The user supplied a short local Android recording of a double transition into onboarding step1, a growth view whose record list was empty despite saved birth values, and account deletion returning toward child onboarding. The separate NETWORK_ERROR screenshot was explicitly withdrawn as an internet issue; no connectivity/schema repair is included here.

## Reproduction and correction

The local9.46-second720x1600 recording shows the first country/preference screen around7.625seconds, a blank/transitioning surface at7.75seconds, and another entry around8.125seconds. Local contact sheets remain in the ignored signup-step1-video-review directory; account identities and child values are not copied into this report. The device build number was not independently read from the recording.

The delivered17 source had competing post-auth navigation in the root Linking listener, callback route and resumed provider form; a fresh guardian was also sent through child identity before its prerequisite redirect to country. Real Expo Router stack regressions against the preserved17 routes reproduce two country mounts and unauthenticated callbacks entering child onboarding. The corrected source removes root-level OAuth navigation and makes the callback route the navigation owner. Focus/generation/guardian guards stop former forms and late lookups from redirecting. Browser-only provider results converge on the same callback route; cancellation stays on the form, existing guardians go Home, and fresh guardians go directly to their first missing onboarding prerequisite. Callback processing uses primitive parameters and one URL candidate; it preserves scoped consent synchronization before navigation and does not log URL parameters. This is single navigation ownership, not a claim that every underlying legacy SDK callback exchange has been redesigned.

The installed Router58.0.28 source (`build/getLinkingConfig.js` and `build/link/linking.js`) already subscribes to native Linking events and maps the callback file route. Removing the second root navigation listener retains native file-based routing. Existing source/SDK58 routing contracts and focus APIs were checked; no dependency/configuration update is made.

After a confirmed account-deletion receipt and local session removal, Profile now clears the onboarding draft and private navigation stack before replacing with public welcome. The backend deletion request and bounded erasure process are unchanged. The preserved17 handler fails the regression because private history remains available via Back; the corrected handler passes. A former guardian's child lookup completing after logout or account change cannot reactivate that child or clear the newer guardian's child.

Growth now lists the existing authorized profile birth facts as initial entries, labelled Al nacer / Datos del perfil. Weight, length and head circumference follow the same filters as follow-up records; the counter counts visible authentic entries. These facts have presentation keys only: no anthropometry ID, measurement timestamp, evaluation, persistence write or historical backfill is invented. A confirmed birth-day measurement overrides the profile projection for that metric, using the backend civil date or server-provided zero-age metadata, consistently in graph/table/list. Loading, denial and foreign scope continue to hide birth facts. A profile-only birth point displays an honest initial-record explanation instead of a misleading unavailable-reference assessment. The existing follow-up history and server evaluations are preserved.

## Fresh verification

- Full Jest: **303 suites / 1,066 tests passed**; `build17-feedback-final-tests.json`.
- TypeScript: passed.
- Official Expo lint: **0 errors / 89 warnings**, down from91; `build17-feedback-lint.json`.
- Native-only, thin routes, roadmap scope and whitespace checks: passed.
- Red receipts: `build17-feedback-auth-red.json`, `build17-feedback-deletion-red.json` and the initial growth/stale-auth repro. Final tests cover deep-link/provider races, browser-only success, cancellation, existing children, missing sessions, deletion back-stack clearing, late foreign-guardian results, birth filters/dedupe and denied/loading masking. The older route test was adjusted to accept the same authentic value in both chart and initial-entry list.
- Candidate snapshot: `build17-feedback-next-source.json`,433 runtime/four configuration hashes, based on private17 and intended for a later18 candidate. Production configuration/dependency hashes are unchanged. The original17 snapshots, AAB/IPA and delivery receipts are preserved.

## Delivery boundary

These are local source corrections. No new native build, store upload, OTA update, public release, backend deployment, migration, remote account change or destructive QA action was performed. The Google Play/TestFlight17 binaries do not acquire these corrections automatically. Physical-device verification requires a separately generated new candidate. The shared dirty checkout and unrelated prior work are preserved; no focused commit or closed native quality gate is claimed.
