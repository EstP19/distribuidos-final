# Growth, private avatars and navigation cache — 2026-10-29

## Current acceptance

Production backend corrections are deployed and authenticated reads pass. Android build 12 is installed retaining its session; after the user changed the blocking internet connection it displays three observed weight points and the backend evaluation, including three consecutive exits/returns with no loading/error state. iOS build 12 is VALID / IN_BETA_TESTING in the existing internal Creciendo QA group; human iPhone acceptance remains pending. Builds 9–11 are superseded. No Play rollout or App Review has been performed.

The user confirmed on installed Android build 10 that the new test-profile photo saves and remains visible after leaving and returning. Request-JWT resolution plus a HEAD request independently returned HTTP 200 and an image MIME type. No photo bytes, personal values, child IDs, credentials or signed URLs were exported.

## Reproduced failures and correction

Production originally returned one history record / zero evaluations for a populated authorized profile, while the corrected backend returned seven / five. PR #17 fixed compatibility with persisted measurements and evaluation projections. PR #18 adds optional bounded chart coordinates, current age and existing approved presentation copy using the unchanged backend age engine. Clinical package hashes, decisions, schema and authorization are unchanged.

The original mobile flow cleared growth on focus and blur and forced overlapping requests. The first cache also timestamped request start rather than completion, required successful evaluation before reusing history and replaced populated screens with loaders on refresh. Four regressions reproduced those problems, including reuse beyond a short verified context, before the correction.

The current in-memory cache:

- Keys facts by guardian, care space, child and contract; coalesces concurrent requests.
- Starts its 60-second freshness window at completed response, bounded by verified context expiry.
- Keeps successful history independently when evaluation fails, with a 30-second evaluation retry backoff. Within fresh history it retries evaluation without downloading history again.
- Preserves the populated screen during warm refresh and invalidates after confirmed writes.
- Clears on child/guardian change, logout, permission denial and denied write; late cancelled requests cannot restore facts.

The graph uses actual recorded observations, latest-value annotation, metric/record filters, semantic light/dark colors and an accessible table. Age coordinates and displayed age come from the backend. There is no invented reference band, P15/P85, median, delta or local clinical calculation; the current contract does not supply reference-series points.

Private photos use authorized canonical guardian/child paths or precisely matched legacy names, short signed URLs, bounded memory caching and scoped cancellation. Confirmed uploads use opaque leaves and correct MIME types, never overwrite/delete a predecessor or report a local file as remote success. Three old objects do not exactly match directory child IDs and were left untouched. The directory contains eleven profiles; only two pass authoritative scope resolution. No access grants or historical photo associations were changed.

## Fresh verification

- Full mobile suite: 285 suites / 946 tests passed after cache/design/logo changes. TypeScript and scoped lint pass. No extra profile-test timeout was needed when run without concurrent Jest processes.
- Additional real-router regression: five tests passed; three trips from Crecer to Home and back preserve the observed graph and perform zero additional fetches, including context/history/evaluation requests.
- Four cache regressions failed before implementation and pass afterward. Existing denial, cancelled-read, child/guardian isolation and confirmed-write invalidation tests continue passing.
- Expo Doctor: 20/20 checks pass. Expo dependency check passed against the installed SDK 58 map; the sandbox run reported its offline version-check limitation.
- Native-only, thin-route, roadmap-scope and diff checks pass.
- Exact user-supplied launcher PNG is copied unchanged (SHA-256 a84081b186db36cfb573c008959dad297b57b135759d4680431f2ffde5319a7a). Android isolated prebuild passes; adaptive/round resources use the same artwork with native safe-area composition. iOS Icon Composer compilation/render inspection remains pending with the new IPA.
- Preliminary installed build 10 rendered three actual weight observations and their line. This does not close final build 12 acceptance. The phone display setting has been restored to the value recorded before testing, verified by reading it back.

## Backend deployment evidence

PR #17: https://github.com/Nick0oo/AgentTrujillo/pull/17 — merged as 39953b55aaa8adf7b04000e4419f859fe77ddf05; main verification/deployment run 40958275078 succeeded.

PR #18: https://github.com/Nick0oo/AgentTrujillo/pull/18 — commit dc060267306c478fcde16e59195aa7ced1df9868, merged as f92d931d8a24dd70fc306b227c676b506d207f10; main verification/deployment run 40968736035 succeeded.

Authenticated production after PR #18: populated authorized profile history HTTP 200 / seven records; evaluation HTTP 200 / five points; chart contains seven age coordinates and approved copy. The new test profile retains its own empty history and chart observations. Registration replay from the preceding verification returned 200 with the same child; changed replay returned 409 IDEMPOTENCY_CONFLICT. No duplicate or additional measurement was created by these checks.

## Current native candidates

- Android production build 12: 3e51cda1-f1cb-45e3-bfe4-195b6c8c999e.
- iOS production build 12: a8f4d890-7b82-4ffe-a60c-c682c8f2b5e7.

Both use production EAS environment and existing signing credentials. AAB, derived QA APK and IPA verification pass. Android install retaining the session, repeated navigation, private-avatar persistence and new packaged launcher artwork are verified. The graph/evaluation remain ready in dark mode and after restoring the original light preference. Human iPhone acceptance remains open; no store publication has occurred.

- iOS build 12 finished and its IPA passed identity/version, archive, production-endpoint, correction-marker and signing-material-presence checks: 33,924,470 bytes, SHA-256 f3af6f012d2dc87f2487a7b4a9878bb28574c0c0333cbcce45b94e527cf44e79. The native legacy launcher PNG extracted from the IPA was decoded from Apple's optimized PNG encoding for inspection only; it visibly contains the full supplied logo on the intended background. Original source and IPA were unchanged. EAS TestFlight submission 7bc0aee0-d31e-473e-9836-c7f784128170 finished; Apple processing and final QA-group assignment remain pending. Android build 12 is still compiling. Existing QA group currently has two testers; no tester was added or messaged.

- Apple build 12 (c7bdf14d-3afb-410e-be60-f118b0b84e38) is VALID and assigned to the existing internal Creciendo QA group. API confirms IN_BETA_TESTING. Existing builds/testers were preserved; no invitations, App Review or external beta submission were performed. Human iPhone acceptance remains pending. Android USB was detected again as unauthorized, so final installation will require the phone's authorization prompt when the APK is ready.

- Android production build 12 finished (2026-10-29T23:14:11Z). AAB verification passes: 92,386,346 bytes, SHA-256 5e3847a34405929fe1c63fc3545ba9a4a1f98e70cda8a2b0a8b49bb4f268bf79, bundletool valid, com.creciendo.app/code 12, production endpoint and no tunnel, 64 native 64-bit libraries with 16 KB PT_LOAD alignment. QA universal APK derived from that AAB using the existing local QA signing identity passes archive/bundle/alignment checks (135,145,232 bytes; SHA-256 9c52cb353bf888543c3f421afebc75f139d282cb297ee4357515a1342fd709ed). adb install -r succeeded and installed package inspection confirms 1.0.0/code 12. No uninstall or app-data clearing occurred. New launcher artwork and native inset resource are present in the final APK; the extracted foreground visibly matches the supplied logo. Native screen acceptance is in progress; no Play upload/rollout has occurred.

## Final Android recheck after network change

The user supplied new screenshots showing a connection failure in Crecer despite measurements in Home/Controls. Code comparison confirms those other routes read anthropometric_measurements directly through Supabase, while Crecer uses the governed backend. Controls additionally merges local cached/birth metadata; those synthetic fallback rows were not imported into the governed history.

A temporary unauthenticated Android Java HTTPS probe first timed out after 15 seconds against the backend. The user then confirmed that the current internet connection blocked that domain and changed networks. A subsequent device probe returned Supabase 401, public website 200, backend HTTP 301 and backend HTTPS 401 in under one second each. This was a transport check only, without credentials or clinical data. The temporary device probe JAR was removed.

In the same installed build 12, pressing Retry after the connection change loaded the observed plot and backend evaluation. Three actual Home → Crecer trips each report three observed weight points, evaluationReady=true, loading=false and error=false. The private avatar is still present in Home and Profile. Selecting dark mode preserves the plot/evaluation; restoring the previously selected light mode does likewise. The last screen is Crecer with data loaded. Own-UID AndroidRuntime/ReactNativeJS inspection reports zero error lines and no fatal indicator. No screenshot or photo pixels were exported for these checks. All packaged runtime/config/assets still match the build-12 source checksum receipt; only diagnostic/evidence/test files changed after build upload.

The remaining acceptance is the user's iPhone check through TestFlight 1.0.0 (12). The new user screenshots are evidence of the preceding network failure, not successful iPhone acceptance. The AAB is verified and ready for the user's Google Play upload; no Play Console upload or rollout was performed.

## Branding correction after iPhone screenshot — build 13

The user rejected the legacy VACUNACIÓN artwork on the welcome screen. Build 12 had corrected the launcher only; the welcome component still imported the old embedded base64 image and splash/auth/shared-header/settings references still selected earlier artwork. The user separately withdrew an unrelated screenshot about editing a visible name; no work on another project was performed.

The welcome screen now uses the exact canonical assets/images/creciendo-launcher.png. Splash configuration and all three other active brand-image consumers use that same file. The original source SHA-256 remains a84081b186db36cfb573c008959dad297b57b135759d4680431f2ffde5319a7a. No raster edit, logo redraw, navigation change, clinical change or old-source deletion was made.

Four affected suites / 13 tests pass, TypeScript passes, Expo Doctor 20/20 passes, dependency check passes against the installed SDK map (sandbox offline limitation recorded), scoped lint has zero errors / two pre-existing warnings, and native/route/scope/diff gates pass. Two initial tests exceeded Windows' five-second timing limit; all assertions pass with a 30-second CLI timeout, without changing test assertions or production behavior.

New production candidates retain existing signing and environment: Android 7e827e18-2cb3-4cb5-a901-8862fa48366c / iOS e7fe9998-32e1-4b7c-9222-4ebe55ef0d3b, version 1.0.0 (13). Compilation, final archive checks and delivery are pending. Build 12 remains superseded for branding acceptance; its successful growth/cache/photo tests remain evidence of those unchanged features. No store publication is authorized or performed.

- iOS 13 finished and passes archive/identity/production/growth-marker verification. The new branding gate confirms legacyWelcomeLogoAbsent=true and ownerLogoPackaged=true, using the owner's exact PNG bytes inside the IPA. IPA size 34,949,374 bytes; SHA-256 6b960ba339800760567d226821c05d269447d88eaaa29a9eaf4e6b99a5dc91cf. The frozen branding-source checksum receipt still matches. TestFlight submission is in progress; Android is compiling. USB re-enumeration using the existing ADB key now detects one authorized Android device.

- Apple processed build 13 as VALID and it is assigned to the existing internal QA group, with IN_BETA_TESTING confirmed. EAS submission 3c90b1b5-7333-4615-89ef-bef7c8db2b7d finished. The user reports still seeing the old welcome image; installed iPhone build confirmation is pending. Fresh IPA inspection confirms the exact old base64 and old src/assets/logo.png are both absent, the canonical owner's PNG is packaged under assets/assets/images/creciendo-launcher.png, and EXUpdatesEnabled=false with no OTA URL. Do not treat the screenshot report as resolved solely from archive checks and do not regenerate another build without identifying the installed version or new evidence.

- Branding 13 completed: Android AAB 93,290,864 bytes / SHA-256 3c44bc5571a8538a095c17bce2bd621162a3244ddeac364efedb060177e470dd passes bundletool/identity/production/16 KB library checks plus legacy-logo absence and canonical-owner-logo presence. Derived QA APK 136,066,848 bytes / SHA-256 d2e2d58ebc59fceece1c3afdd6a2707be0c9e8449549f1b608330edcfee36fda passes the same applicable archive/logo/library checks. adb install -r succeeded and package inspection confirms code 13. The public welcome route rendered its welcome-screen and continue-button IDs without signing out; no screenshot was exported because subsequent focus/capture guards did not pass. Returned navigation to the app root and preserved session/data. The delivered AAB copy is release-artifacts/Creciendo-1.0.0-13.aab with the same verified checksum.
- iPhone build 13 (11876eae-af9d-4431-996f-797ee9ab274a) is VALID / IN_BETA_TESTING in the existing internal Creciendo QA group. After the earlier old-image report and installed-build follow-up, the user explicitly confirmed: “Funciona con el nuevo logo”. This closes the welcome-logo rejection on iPhone; it does not independently close unrelated clinical/device gates. No App Review, tester invitations, Play upload or store publication was performed.
