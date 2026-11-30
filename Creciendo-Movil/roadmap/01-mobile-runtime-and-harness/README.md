# Module 01 — Mobile Runtime and Harness

This module converts the Expo 57 starter into a reproducible, native-only development baseline. It creates the quality and development-build surface every later Creciendo module must inherit.

## Entry gate

- The atomic roadmap documentation has passed its root structure review.
- The worktree is clean before `CR-01-01` begins.
- `package.json`, `package-lock.json`, `app.json`, `tsconfig.json`, and the current starter source are readable.
- Exact Expo SDK 57 documentation is reachable at <https://docs.expo.dev/versions/v57.0.0/>.
- No Supabase, Agent Trujillo, EAS cloud, Apple, Google, or production mutation is required for leaves `CR-01-01` through `CR-01-07`.

## Exit gate

All ten leaves are completed and fresh evidence proves:

- installed Expo, React Native, React, Router, and Expo packages are compatible with SDK 57 and recorded without guessed versions;
- the repository has no web script, React DOM dependency, React Native Web dependency, web app config, `.web.*` implementation, CSS module, or web acceptance path;
- display name, scheme, iOS bundle identifier, and Android application ID are recorded and valid before native builds;
- `src/app` contains thin routes while screens, modules, UI, shared infrastructure, config, and tests have explicit homes;
- TypeScript, ESLint, Jest Expo, React Native Testing Library, architectural guards, Expo dependency check, and Expo Doctor have stable commands;
- tests render without network, secrets, a live Supabase project, or a live Agent Trujillo backend;
- `expo-dev-client` and development-only build configuration are present without production or submission profiles;
- one Android and one iOS development build launch and pass the same smoke scenario;
- no generated native project, build artifact, credential, or `.env` value is committed.

BNA component adoption, themes, navigation design, Supabase Auth behavior, transport, clinical modules, commerce, and publication are outside this module.

## Dependency graph

```text
CR-01-01 -> CR-01-02 -> CR-01-03 -> CR-01-04 -> CR-01-05 -> CR-01-06 -> CR-01-07
                                                                                |
                                                                                +--> CR-01-08 --+
                                                                                +--> CR-01-09 --+--> CR-01-10
```

`CR-01-02` removes the web surface before the permanent structure is created. `CR-01-03` records stable application identity before any development client is built. `CR-01-04` owns the source move; `CR-01-05` owns test dependencies and shared fakes; `CR-01-06` adds invariant checks after the structure exists. Android and iOS acceptance may run in parallel only after the shared development-client configuration is committed.

## Approved future parallel groups

| Group | Leaves | Shared dependency | Collision rule |
|---|---|---|---|
| `native-development-builds` | `CR-01-08`, `CR-01-09` | `CR-01-07` | Workers use different platform hosts and evidence files; neither edits config, dependencies, source, lockfiles, or committed native directories. |

All other leaves execute sequentially because they modify shared root configuration, dependencies, source structure, or verification contracts.

## Work-unit index

| ID | Outcome | Type | Execution | Risk | Depends on |
|---|---|---|---|---|---|
| [CR-01-01](01-expo-57-baseline.md) | Record and enforce the exact Expo 57 dependency/documentation baseline | task | sequential | low | — |
| [CR-01-02](02-native-only-surface.md) | Remove the starter's web runtime and add a native-only invariant | task | sequential | medium | `CR-01-01` |
| [CR-01-03](03-application-identity.md) | Record and configure stable mobile application identity | task | sequential | medium | `CR-01-02` |
| [CR-01-04](04-source-and-route-foundation.md) | Establish thin routes and the target source boundaries | task | sequential | medium | `CR-01-03` |
| [CR-01-05](05-test-harness.md) | Add deterministic Expo/RN unit and component testing | task | sequential | medium | `CR-01-04` |
| [CR-01-06](06-quality-and-architecture-commands.md) | Add type, lint, test, native-only, and route-boundary verification commands | task | sequential | medium | `CR-01-05` |
| [CR-01-07](07-development-client.md) | Configure a local/internal development client without production profiles | native-capability | sequential | medium | `CR-01-06` |
| [CR-01-08](08-android-development-build.md) | Prove the baseline in an Android development build | release-gate | parallel | medium | `CR-01-07` |
| [CR-01-09](09-ios-development-build.md) | Prove the baseline in an iOS development build | release-gate | parallel | medium | `CR-01-07` |
| [CR-01-10](10-runtime-foundation-gate.md) | Run the combined module gate and record evidence | release-gate | sequential | high | `CR-01-08`, `CR-01-09` |

## Module verification

Every root or dependency change runs:

```powershell
npm run typecheck
npm run lint
npm test -- --runInBand
npm run verify:native-only
npm run verify:routes
npx expo install --check
npx expo-doctor
```

Native configuration additionally runs `npx expo config --type public` and inspects the redacted result. Android and iOS leaves run their declared development-build smoke scenarios on the target platform.

## Handoff

Completion unblocks `CR-02-01`, `CR-03-01`, and `CR-04-01`. Later modules may add native packages and providers only through their own compatibility leaves. They may not restore web dependencies, bypass `src/ui`, place product behavior in route files, weaken the test harness, or treat Expo Go as acceptance evidence.
