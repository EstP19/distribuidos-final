# Expo SDK 58 baseline — 2026-10-28

The user requested this upgrade because the installed iOS Expo Go supports SDK 58 while this project used SDK 57. The root-approved amendment in `ROADMAP.md` supersedes the earlier SDK requirement without rewriting historical acceptance evidence.

## Dependencies and toolchain

- Node.js: 24.19.0; npm: 11.17.0.
- Expo: 58.0.21; React: 19.3.0; React Native: 0.88.0.
- Expo Router: 58.0.28; `@expo/ui`: 58.0.25.
- Versions are selected by `npx expo install --fix`; `package-lock.json` records exact resolutions.
- Jest and its types move to version 30. `@react-native/jest-preset` must satisfy the `^0.88.1` peer required by `jest-expo` 58.0.13.
- An override pins Expo's transitive optional `react-dom` peer to 19.3.0. npm otherwise selects 19.3.1, whose React peer excludes the SDK's required React 19.3.0. This does not add a web entry point or direct web dependency.

## Compatibility review

- The project uses Continuous Native Generation and has no checked-in `ios` or `android` directory. No native project deletion is needed.
- React Compiler and Worklets are already configured.
- No removed React Native `InteractionManager`, deep imports, `Touchable` root export, removed status-bar props, or `expo-router/react-navigation` imports were found in application code.
- Router layouts already declare tab screens and hide their headers. No custom navigator or removed initial-route prop was found.
- SDK 58 makes `File.write()` asynchronous. Native report export and share-copy creation must await writes before opening the share sheet; regression tests delay the native write to verify ordering.
- Native refs use `ViewInstance`, `TextInstance`, `TextInputInstance`, and `ScrollViewInstance`; list footer/empty components use `undefined` when omitted. Native icon colors are narrowed to the icon library's accepted values.
- Remove the obsolete top-level `splash` field and retain the existing `expo-splash-screen` plugin with the same image, size, and background.
- Add `expo-asset` explicitly, including its config plugin: Expo Font imports it, and npm otherwise nests it under `expo`, making it unavailable to the sibling font package during tests/bundling.
- Adapt `test/setup.ts` to reuse the Jest Expo asset-registry mock through React Native's root `AssetRegistry` export. Expo Asset 58 imports the root export; the preset's mock covers the subpath. Without this bridge, component tests fail on the preset's synthetic asset ID `1`.
- Transform Router 58's new ESM `standard-navigation` dependency in Jest. Accept only the exact React Native `InputAccessoryView` deprecation in the existing console policy; the native keyboard accessory remains supported in SDK 58 and retains its behavior. Replacement is deferred to a dedicated keyboard migration.
- The isolated conversation unit models a focused screen through an effect and uses explicit per-test consent-service responses. This supplies the navigation lifecycle Router 58 now requires and prevents consent persistence from leaking between unit cases; application focus and authorization behavior are unchanged.
- `expo-constants` remains an explicit dependency because application code imports it. Existing storage and icon implementations remain within this upgrade's scope.

## Verification

- Baseline TypeScript check passed on SDK 57 before dependency changes.
- The delayed-write regression tests failed as expected before both missing `await`s were added (2 failed / 10 passed). Final focused sharing/export suites, including rejected-write cases, and the asset-dependent birth-date screen suite passed: 3 suites / 21 tests.
- SDK 58 `npm run typecheck`: passed after strict-API migration.
- `npm run verify:native-only`, `npm run verify:routes`, and `npm run verify:scope`: passed.
- `npm ls --depth=0`: passed with the installed SDK 58 packages.
- Public Expo config reports `sdkVersion: 58.0.0` and only `ios`/`android` platforms.
- Final `npx expo install --check`: passed. Final `npx expo-doctor@latest`: 20/20 passed, including the asset plugin.
- `npx expo export --platform ios --platform android --clear --output-dir .expo/sdk58-export --max-workers 2`: passed, generating iOS (1,873 modules, 6.2 MB) and Android (2,023 modules, 6.5 MB) Hermes bundles and 54 assets. Outputs remain ignored local artifacts.
- Full lint: 21 errors and 94 warnings. Errors are in three files verified unchanged from HEAD: `TypingWaveIndicator.tsx` (19 `react-hooks/refs` diagnostics), `ExactCheckupsScreen.tsx` (`react-hooks/purity`), and `ExactProfileScreen.tsx` (`react-hooks/rules-of-hooks`). No lint rule was disabled. These findings remain outside this SDK migration.
- Last full unit run: 266/274 suites and 859/874 tests passed; 8 suites failed. That run preceded the final Router ESM/focus and InputAccessoryView test-harness corrections. The final affected-suite rerun passed all 7 suites / 33 tests (conversation, child identity, sharing, growth export, and input/text/view primitives), resolving those two migration-related suite failures. The complete suite was not rerun after those targeted corrections.
- Other observed full-suite failures concern unchanged onboarding-recovery fixtures, growth-store backend-summary expectations, GrowthChart/ExactGrowthScreen copy, and config tests that expect the old slug and prohibit existing production/submission profiles. These source/contract mismatches remain open; no clinical behavior or assertions were rewritten for the SDK upgrade.
- Manifest and lockfile dependency/devDependency declarations match; `git diff --check` passed. No commit or SDK 58 platform acceptance is claimed while the broader repository gates remain open.

Previous native acceptance does not prove SDK 58 behavior. iOS/Android development builds must be rebuilt and tested for platform acceptance. No SDK 58 device launch is claimed from TypeScript, Jest, Expo Go, or JavaScript bundle generation.

## Registration release follow-up — 2026-10-29

The fresh SDK compatibility check now requires React Native **0.88.1**. This patch was installed with `npx expo install react-native@0.88.1`; the current manifest and lockfile record it. Expo remains 58.0.21 and React remains 19.3.0. TypeScript and dependency checks pass, and Expo Doctor reports 20/20.

The three prior lint-error sources were corrected without disabling rules: stable animated values use lazy state, the optional mode hook is unconditional, and the checkup view reads an initialized/resumed clock value rather than calling `Date.now()` during render. The initial release run passed 904/909 tests; stale pre-EAS configuration and local-growth-output expectations were reconciled with the current approved contracts. The first corrected full run passed 280 suites / 909 tests. Inspection of the first IPA then caught a legacy service's literal tunnel fallback; the fallback now uses the established stable HTTPS endpoint. Its new regression first failed as expected. The definitive full run passes **281 suites / 911 tests**. Final full lint reports **zero errors and 95 warnings**, including two import-style warnings in the isolated new config regression.

Fresh native build, artifact and device evidence is owned by `docs/verification/2026-10-29-registration-store-builds.md`; historical SDK 57 smoke records are not reused as SDK 58 device acceptance.

## Running locally

Stop the SDK 57 Metro process, then run:

```powershell
npm run start:go -- --clear
```

Open the new QR code using Expo Go for SDK 58. For custom development clients, rebuild using `npm run android` or `npm run ios` on a supported build host, or the existing EAS development profile.

## Official references

- [SDK 58 reference](https://docs.expo.dev/versions/v58.0.0/)
- [Upgrade walkthrough](https://docs.expo.dev/workflow/upgrading-expo-sdk-walkthrough/)
- [SDK 58 release notes](https://expo.dev/changelog/sdk-58)
- [Router SDK 58 migration](https://docs.expo.dev/router/migrate/sdk-57-to-58/)
- [React Native strict TypeScript API](https://reactnative.dev/docs/strict-typescript-api)
