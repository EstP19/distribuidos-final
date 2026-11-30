# Corrections before the next Android/iOS candidate — 2026-11-06

The user authorized fixing the video/audit findings and removing unavailable controls before build 17. This follows the already verified five-stage progress and read-only registered-birth growth presentation documented in `2026-11-05-video-corrections.md`.

## Result

- Onboarding completion dismisses the prior registration stack before replacing it with Home. A cleared review redirects an existing child context to Home, or a new guardian to the registration prerequisites, without rendering placeholder child details. Tests use the real Expo Router stack and verify that Back cannot reopen completed onboarding.
- Profile distinguishes a pending read and a failed authorized query from a confirmed empty child directory. Failed guardian/membership/children reads expose retry instead of claiming no children. Confirmed cached account/child data remain scoped to their guardian. Request generations reject late results and auth refresh for the same guardian no longer cancels the initial load.
- Unsupported vaccine support-photo, PDF/export/share actions remain removed from the main flow. The secondary PDF route now redirects to Vaccines. Its reusable component has no synthetic child/date/document-issued defaults and exposes actions only with a document and an actual callback.
- The unsupported automatic vaccine/checkup/monthly-growth switches and quiet-hours rescheduling controls are removed. The retired automatic synchronization entry point is harmless; it cannot reconstruct reminders from unsynchronized local clinical caches. Saving a future appointment does not automatically request permission or create notifications.
- Controles retains explicit manual scheduling. Permission, guardian/care-space/active-child scope, future delivery time, native receipt and OS scheduling-list confirmation are required. A scope change compensates the newly created notification. Native failures preserve previously scheduled notices; other children's notices are never canceled. Lock-screen title/body contain no child name or appointment details.
- Profile and Inicio show OS-confirmed future notices for the active scope, not enabled preference counts or an invented monthly alert. Late child reads are ignored; native-list failures show an error. Scheduling failure never marks the checkup reminder active. Confirmation displays the actual accepted local date/time.
- The settings metric-system switch had no persistence or conversion effect and is removed; kg/cm remain a truthful static description of the supported units.
- Vaccine detail no longer invents a twelve-day countdown. Profile uses optional native application identity/version/build when available; otherwise it omits an unverified build number. No dependency or native configuration change is needed.
- Growth retains the observed graph, accessible table, registered-birth provenance and backend evaluations. The permanent unsupported-reference banner is removed; genuine loading, errors and missing evaluations remain explicit. No reference band, percentile, age rule or clinical evaluation is invented. The secondary chart copy describes the available user functionality without backend implementation promises.

## Fresh verification

- Full Jest: **301 suites / 1,058 tests passed**. Receipt: `.expo/registration-release/pre17-final-all-tests.json`.
- TypeScript `tsc --noEmit`: passed.
- Official Expo lint: **0 errors, 91 warnings**, matching the prior warning count. Receipt: `.expo/registration-release/pre17-final-lint.json`.
- Native-only, thin-route, roadmap-scope and `git diff --check`: passed.
- Initial red receipts reproduce false reminder confirmation/phantom alerts, missing PDF gating, onboarding back-stack retention, profile false-empty state and the same-guardian auth-refresh interruption. Regression tests cover receipt failure, permission denial, canceled notifications, cross-guardian/space/child isolation, delayed child responses and preserved foreign notifications.
- Local source snapshot: `.expo/registration-release/pre17-final-source.json`; intended next candidate 17. Original production config/dependency hashes are unchanged. Owned-file pre-edit baseline and focused diff are retained under ignored release artifacts, preserving the unrelated dirty checkout.

## Device acceptance still required

No EAS build, phone installation, Supabase mutation, production deployment or store submission occurred in this correction. Automated tests do not establish physical-device acceptance. The existing installed/store build is unchanged.

After generating a new candidate, verify on Android and iPhone: five-stage initial/sibling onboarding and Back after completion; first profile load and retry; actual growth history/birth data/graph/table and cache re-entry; confirmed control/vaccine/milestone writes; removal of PDF/support-photo controls including the old deep link; and manual reminder denied/granted permissions, actual OS scheduling, delivery timing, active-child switching and light/dark appearance. Never delete an existing account/child as QA.

## Framework references

Exact SDK 58 API documentation and installed Expo 58.0.21 / Router 58.0.28 / Notifications 58.1.7 types were checked. The current web reference recommends newer patches; no package activation or update was made:

- https://docs.expo.dev/versions/v58.0.0/sdk/router/ — dismissAll/replace and current-stack semantics.
- https://docs.expo.dev/versions/v58.0.0/sdk/notifications/ — native scheduling receipts, permissions and scheduled-list queries.
- https://docs.expo.dev/versions/v58.0.0/sdk/application/ — native app/build constants; installed module source supplies the optional bridge property names.

No focused commit is claimed: the shared checkout contains extensive pre-existing overlapping changes, and the new native acceptance remains open.
