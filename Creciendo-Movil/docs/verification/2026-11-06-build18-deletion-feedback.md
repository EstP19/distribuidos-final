# Build18 deletion navigation feedback — 2026-11-06

The user reports that confirming account deletion opens country/timezone onboarding, permits the rest of registration, and ultimately fails with SERVICE_UNAVAILABLE. This correction owns local session/navigation behavior. It does not repeat deletion, create remote accounts, change Supabase/backend services, or retroactively modify delivered18 artifacts.

## Reproduction and cause

Four failing behavior tests reproduce two independent races in the18 source: Home's child query can finish with an empty/denied result after sign-out and replace welcome with child identity; a storage or SDK session read can recover the old guardian after explicit local logout. A fifth real-router failing test shows the actual root layout leaves the private profile mounted after its session is revoked. Red receipts are retained locally as build18-deletion-red.json and build18-boundary-red.json. All fixture identities and values are synthetic; no real account was deleted for these tests.

Home checked the current guardian only in its non-empty result branch. The empty/error branch cleared child state and navigated without that check. The root navigator and initial onboarding routes also had no reactive session boundary. Thus a replacement to welcome alone could not establish an invariant against other mounted routes or later navigation.

## Final behavior

- Session restoration checks a revision after storage/SDK awaits. Explicit logout blocks automatic restoration until a new explicit login; an old result cannot replace a new guardian either. Installed Supabase Auth sign-out removes its SDK session even for a server sign-out error; no new persistent token or tombstone is introduced.
- A reactive session provider restores the initial session before mounting the child provider/navigation. The complete private app group is protected by the root native stack. A thin app Slot layout establishes that group without duplicating a navigator.
- All16 onboarding steps are protected by their native stack; welcome remains public. Revocation removes protected routes/history, clears the draft, and directs to welcome. A late country/review route cannot mount without a session. Sign-up stays accessible and only a new signed-in session reopens onboarding.
- Home rejects failed, malformed and foreign/expired-owner query results before treating them as an empty family or clearing state.
- Country/timezone's standalone Back action has a welcome fallback. Both native selection modals handle Android requestClose so Back dismisses the picker.

These guards control presentation; backend authorization remains mandatory. No changes to deletion order, retention, clinical data, RLS or public distribution are included. The screenshot's server error is not independently classified as an outage or repaired here; the invalid post-deletion onboarding path is blocked before it can submit.

## API and verification basis

Installed Expo58.0.21, React Native0.88.1 and Expo Router58.0.28 match the existing lockfile. Reviewed the exact [Expo58 Router reference](https://docs.expo.dev/versions/v58.0.0/sdk/router/) and installed StackClient/Protected declarations/source. Stack.Protected supports guard and redirectTo. The58 Stack does not accept initialRouteName as a component prop; no such unsupported prop remains. No dependencies/native configuration changed.

Actual-root/stack tests cover all16 anonymous onboarding entry points (zero protected mounts), revocation from profile and review, a late route replacement, an anonymous non-tab app link, ordinary sign-up/new login, cold session restoration without a welcome flash, and leaving the standalone country/timezone screen. Separate tests reproduce and guard stale child queries, SDK/storage restore races and picker Back behavior. Final full-suite and source snapshot evidence will be recorded below after verification completes.

Native Android/iPhone acceptance remains pending in a new artifact. The installed/store18 build still contains the reported behavior. No next build, upload or public submission was started. Existing dirty work and18 receipts/artifacts are preserved; no broad source staging or focused commit is claimed before native acceptance.

## Final local verification

All306 suites/1097 tests pass after the final runtime changes, including the actual-root router boundary and restore/Back regressions. TypeScript passes. Official Expo lint reports0 errors/88 existing warnings; native-only, routes, scope and whitespace gates pass. Ignored build18-deletion-next-source.json records436 runtime/four unchanged production configuration hashes. Both signed18 artifact hashes were rechecked unchanged. No native build was started; physical acceptance remains pending.
