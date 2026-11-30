# Registration release preparation — 2026-10-29

## Native rejection and replacement candidates

The user rejected Android build 9 after login because growth data/chart and private photos were still incorrect. The historical build/compiler evidence below does not close that native failure. Follow-up corrections are tracked in `2026-10-29-growth-avatar-cache.md`; the final full mobile run passes 284 suites / 932 tests, TypeScript and lint (zero errors, 95 warnings), plus native/route/scope gates. Production backend PR #17 was explicitly authorized, passed CI and was merged; the deployment pipeline completed successfully and authenticated production checks pass (7 history records / 5 evaluations, registration replay without duplicates).

New production candidates are compiling with existing signing and version 1.0.0 / build 10:

- Android AAB: `da5cd312-7ce8-4dd8-ad9d-58319186af27`.
- Apple IPA: `4ec5c549-6b60-4d5e-9334-150e914a3a24`.

They must pass archive/identity/endpoint checks and device testing before acceptance. No Play rollout or App Review is authorized. The three old avatar objects are not associated by exact filename with any current directory profile; they have not been reassigned by guesswork.

The user requested new Android and Apple builds with the child-registration corrections, ready for later store upload, and offered Android USB plus an iPhone with TestFlight for testing. This authorizes the existing EAS project builds and device verification. It does not declare App Review, Play rollout or publication complete.

## Source and configuration

- Existing identities remain `com.creciendo.app` on both platforms; EAS project identity was checked against `app.json` and the authenticated service.
- User-facing version remains 1.0.0; initial candidate build 8 was superseded by definitive build 9 on each platform after binary inspection. Existing remote signing is reused with `--freeze-credentials`; no signing-key replacement is requested.
- SDK 58.0.21, React 19.3.0 and the compatibility-required React Native 0.88.1 patch are installed.
- The existing production EAS environment targets `https://agent.creciendo.com.co`, the expected Supabase project and application environment `production`. Only boolean/key-presence checks were recorded; no key values are in this report.
- `registration-test` is a separate internal Android APK profile using the existing ngrok tunnel and the same application source. Its APK is for USB testing only. Production store profiles do not contain ngrok or localhost overrides.
- The inspected source tree includes the newly added registration tests and excludes private env files. Its 1,465-file manifest (excluding Git/cache/build output) has SHA-256 `75b4de4e97d7ffdbc71be7f0d422e10000d28f758a1bb71d7acae5b6fe9e4da8`. EAS metadata points to the existing HEAD because the tested working tree contains uncommitted SDK, registration, growth and chat corrections; the old commit alone is not the build-source identity. The inspected manifest is retained only under ignored `.expo/registration-release/`.
- Definitive source after the binary-detected legacy fallback correction: 1,468 files, manifest SHA-256 `1bd84be08b11e6d193467b9a63feb29d38f3dfce42a6361710f552e9504e2618`. The copied legacy config has no ngrok literal and includes the new missing-URL regression test. The two new regression cases first reproduced one failure / one pass, then passed after the minimal stable HTTPS fallback correction.

## Fresh pre-build gates

- Full Jest before binary inspection: **280/280 suites and 909/909 tests passed**. Definitive run after the fallback correction: **281/281 suites and 911/911 tests passed**.
- TypeScript passed.
- Final full lint: **0 errors**, 95 warnings (93 existing plus two CommonJS import-style warnings in the isolated configuration regression). No lint rule was disabled.
- Native-only, thin-route and roadmap-scope guards passed.
- Expo dependency compatibility passed; Expo Doctor **20/20**.
- The focused config, growth and lint-corrected component run passed **7 suites / 31 tests** before the final full run.
- The dependency audit still reports tooling findings, including nested Expo CLI Zod, while the directly imported app Zod is 4.6.7. No force upgrade/downgrade or claim of a clean security audit is made.

## Production registration verification

The first unauthenticated production probe timed out. The user identified VPN/network interference and requested another attempt. The next probe returned HTTP 401 `AUTHENTICATION_REQUIRED` with TLS validation enabled; no server/proxy/certificate setting was changed.

The supplied test account then authenticated against the production URL. The existing registration operation replayed with HTTP 200 and the same child. A changed replay returned HTTP 409 `IDEMPOTENCY_CONFLICT`; directory and profile reload returned HTTP 200, unchanged at 11 profiles, with matching stored fields and exactly one copy of the test child. All five permissions resolved; child context and isolated empty measurement history returned HTTP 200. No second child was created by this production check. Credentials, personal values and child identifiers are absent from the evidence.

## Build jobs

| Platform/artifact | Build ID | Version/build | Profile |
| --- | --- | --- | --- |
| Android AAB | `dc4b62bc-fdd6-4e43-ba33-4e4ea5848763` | 1.0.0 / 9 | production |
| Apple IPA | `f242ee02-417e-4dd0-beab-feeee1b4465a` | 1.0.0 / 9 | production |
| Android test APK | `4fec0c67-59b7-416f-995c-d95ee035ae00` | 1.0.0 / 9 | registration-test |

Builds were requested with `--non-interactive --freeze-credentials --no-wait --json` and without automatic store submission. All three definitive builds finished successfully.

| Artifact | Bytes | SHA-256 |
| --- | ---: | --- |
| Production AAB | 92,241,907 | `41b53bb9f757e60f23a68eb88396a442d8248e574b4bdd2093a04802ecfaa5f7` |
| Production IPA | 33,738,114 | `94c6962ec8ddb72b06ea559b91cfb327ff388d290fae869548bb63ef4d3fec7d` |
| Internal tunnel APK | 134,912,027 | `b10812f166139e3836595f03487d9c1f2c3615e3addfdabbb057ec42f07f53ac` |
| APK derived from production AAB | 134,998,150 | `457c3fc9bfd5cf785943c86982be54d12f7a89c5972ee8392c0406887c01b1ee` |

ZIP integrity passed for the store archives and both APKs. Google bundletool validated the AAB and confirmed package `com.creciendo.app` and version code 9. Its native bundle embeds the production endpoint and has no former tunnel hostname. All 64 inspected 64-bit ELF libraries satisfy at least 16 KB PT_LOAD alignment. Signed bundle metadata is present. A local random-password test keystore under ignored QA artifacts was used only to derive the installable APK; the signed Play AAB was not modified.

The first IPA candidate (`ab53247d-808f-4a7c-a2c0-f115c8023323`, build 8) compiled successfully and passed ZIP integrity, bundle identity/version, native bundle and signature-presence checks. Binary inspection found the legacy default ngrok URL inside its JavaScript bundle even though its active URL was production. This candidate is not approved as the final upload artifact. The two old queued Android jobs (`f33e28cb-d76a-4bcb-bfa5-a2dec334516d`, `abe3e756-b2d1-42f2-8f87-525448df552f`) were canceled, preserving resources. Build 9 must pass the same inspection with the legacy tunnel literal absent from store bundles. No applied backend migration or account data was changed by this correction.

## Native verification status

- Definitive iOS build `f242ee02-417e-4dd0-beab-feeee1b4465a` finished successfully. Downloaded IPA: 33,738,114 bytes; SHA-256 `94c6962ec8ddb72b06ea559b91cfb327ff388d290fae869548bb63ef4d3fec7d`. ZIP integrity passed; native Info.plist confirms `com.creciendo.app`, version 1.0.0 / build 9, minimum iOS 16.4. Code signature and provisioning are present. The native JavaScript bundle contains the production endpoint and no longer contains the former test-tunnel hostname.
- TestFlight upload was attempted with the existing submission profile and exact verified build. EAS returned missing App Store Connect submission credentials: no complete API key is configured. An interactive inspection also offered generating a new API key rather than selecting a configured key. No key was generated or replaced and no upload/submission ID was created. The user was asked how to provide/configure this missing access or whether to upload manually. Compilation success is not recorded as an iPhone device test.
- The user then explicitly authorized configuring App Store Connect access in EAS, encountered expired Apple CLI authentication/2FA, and created a new team key in their already authenticated browser session. They supplied the exact new key-file path and public identifiers. A short-lived ES256 JWT was created only in memory and Apple returned HTTP 200 for the existing app with matching bundle ID. The specific new key was then supplied to EAS, stored by its credential service and assigned to Creciendo for EAS Submit. The earlier `.p8` was not used, edited or revoked; distribution signing was unchanged. No private key/password/token was saved in source or evidence. This resolved the authentication blocker without changing 2FA settings.
- Exact TestFlight submission `3af29de3-1e14-4a5e-8af6-59caaa90d30f` was scheduled for build 9. Remote upload/processing and iPhone acceptance remain to be verified. No App Review submission or publication was requested.
- That submission subsequently finished successfully. Apple's API confirms build `296a2e18-7b71-492d-8d5e-34c4c7071978`, version 9, state `VALID`, not expired. Read-only inspection found no beta groups, so an empty internal `Creciendo QA` group was prepared with only this build and automatic access to future builds disabled. No tester was added or invited by the agent. The user was given steps to add their own account and install 1.0.0 (9) using their authenticated App Store Connect session.

- Android USB is authorized; OS Android 14, arm64. Creciendo was not already installed, so no existing application data was removed. The production-derived APK installed successfully and launched. Native package inspection confirms installed version 1.0.0 / build 9, and the process remains running. The welcome and sign-in screens were observed through bounded/redacted accessibility state. The user was asked to log in privately with the test account before the registration journey; no password is sent to Android through shell arguments. Full registration/restart smoke remains pending that authenticated device state.
- An iPhone with TestFlight is available according to the user. Upload, processing and device acceptance are still separate from native compilation and remain pending.
- No screenshot, UI hierarchy containing personal data, credential or signing file is retained in this report. Generated binaries/tools/reports stay in ignored local artifacts.

## Official build references

- [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/)
- [EAS remote version management](https://docs.expo.dev/build-reference/app-versions/)
- [EAS environment separation](https://docs.expo.dev/eas/environment-variables/)
- [Android Platform Tools](https://developer.android.com/tools/releases/platform-tools)
