# Module 05: Onboarding, Care Spaces, and Children Release Gate

## Status: CLOSED — ANDROID-SCOPED LOCAL ACCEPTANCE

Module 05 is closed for the user-authorized Android development-build scope. The iOS development-build obligation remains explicitly deferred because no iOS device is available; this document does not claim two-platform release evidence.

### Scope and authority

- The mobile app remains a client of Agent Trujillo. It does not implement backend authorization, clinical calculations, Supabase clinical table access, or persistence rules.
- Supabase Auth identifies the guardian; backend-authorized context binds care space and child scope.
- Onboarding drafts and recovery actions are validated at the mobile boundary. No draft, OCR-like value, or local identifier is treated as confirmed clinical truth without backend validation and explicit guardian confirmation.
- Android is the accepted local platform for this continuation. Production deployment, store publication, and remote provider mutation are outside this gate.

### Implementation coverage

The onboarding screen, flow, transport, success, sibling, edit, and recovery work is present in the repository and covered by the current verification suite. The later leaves have focused evidence:

| Leaf | Implementation evidence |
|---|---|
| CR-05-01 through CR-05-17 | Existing onboarding implementation commits `652ff78`, `b097f7d`, `aceacb6`, `490c986`, `5c7aa5b`, `4483ca1`, `7dabb0f`, `fe70570`, `9f7807c`, `69fe1f2`, `a60301b`, `9d4b9f3`, `860efdd`, `2f911c4`, and `cf90e9e`; current onboarding screen and state tests pass. |
| CR-05-18 | `d5818fb` plus backend compatibility evidence `22f2da4`; idempotent onboarding submission and extended child fields are validated against the local Agent Trujillo fixture. |
| CR-05-19 | `1802fb5`; success is protected by confirmed child/care-space context and clears the draft only after explicit confirmation. |
| CR-05-20 | `e7201f6`; sibling flow preserves the current child until explicit confirmation and rejects foreign/stale scope. |
| CR-05-21 | `de80b94`; child edit is restricted to approved mutable fields, uses immutable submission, and fails closed on foreign scope. |
| CR-05-22 | `177c3f6`; recovery validates immutable drafts, requires explicit authorization context and phase, handles expiry/schema/conflicts, and rejects stale or changed scopes. |

### Automated verification

- Focused onboarding verification: **25/25 suites, 121/121 tests passed**.
- CR-05-22 focused verification: **28/28 tests passed**.
- Full mobile verification: **255/255 suites, 736/736 tests passed**.
- `npm run typecheck`: passed.
- `npm run lint`: passed with no errors.
- `npx expo install --check`: passed.
- `npx expo-doctor`: **21/21 checks passed**.
- `npm run verify:native-only`: passed with zero web violations.
- `npm run verify:routes`: passed with zero thin-route violations.
- `npm run verify:scope`: reports only the pre-existing tracked `.env`; no environment file or secret was changed by this gate or CR-05-22. This residual is recorded rather than silently altered because environment paths are outside the module scope.

### Android development-build evidence

- `adb devices`: `emulator-5554` online.
- Package: `com.creciendo.app`.
- Relaunch check: force-stop followed by Android launcher start reached `com.creciendo.app/.MainActivity`; no new fatal startup exception appeared in the activity check.
- The accepted evidence is local Android development-build behavior only. iOS remains deferred by the user's explicit scope.

### Safety, isolation, and recovery result

- Family names, preferred name, birth date, birth time, birth timezone, country, prematurity, gestational age, allergies, and birth weight remain typed onboarding values and are sent through the existing versioned submit boundary.
- Recovery rejects corrupt/unknown draft fields, invalid timestamps, newer schemas, expired drafts, incomplete authorization context, foreign guardians, changed care-space/child scope, revoked membership, deleted care space, suspected duplicate child, backend conflicts, and permanent failures.
- Retryable network/service failures retain only the bounded operation needed for an explicit retry; cancellation, stale responses, scope changes, unauthorized outcomes, and permanent failures clear protected operation state.
- The active child is not inferred from a route parameter or local cache. Existing dashboard/child-context gates remain responsible for authoritative active-child selection after onboarding success.

### Gate decision and handoff

All required Android-local implementation and automated gates pass for the authorized continuation scope. Module 05 is closed and the next roadmap-ready product work is Module 07 (`CR-07-01`), because Module 06 is already recorded as completed under its Android-scoped gate. iOS development-build evidence, production release, and remote backend mutation remain residual work outside this closure.
