# Creciendo Mobile Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended when explicitly authorized) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the Expo 57 starter into a secure, accessible mobile shell that authenticates tutors, selects one authorized child, and consumes Agent Trujillo's typed HTTP/NDJSON contracts.

**Architecture:** Expo Router files remain thin and render screen modules. Product behavior lives in deep modules behind small interfaces; `src/ui` hides Tamagui, and `src/lib/transport` hides HTTP and NDJSON. The mobile app never computes clinical outputs or writes clinical tables directly.

**Tech Stack:** Expo SDK 57, React Native 0.86, React 19.2.3, Expo Router, TypeScript, Tamagui 2, Supabase Auth, TanStack Query, Zod, Jest Expo, React Native Testing Library.

## Global Constraints

- Read exact versioned documentation at `https://docs.expo.dev/versions/v57.0.0/` before writing code.
- Keep React Native New Architecture enabled.
- `src/app` contains routes only; screens, modules, hooks and UI primitives live beside it under `src`.
- No Supabase service role, model provider key, Stripe secret or clinical rule may enter the bundle.
- The app never diagnoses or prescribes and always presents the pediatric consultation recommendation.
- An urgent response shows only the approved recommendation to attend emergency care; it creates no alarm, notification, action button, appointment or clinician contact.
- Every cache key, request, stream and local outbox entry is separated by tutor and active child.
- Clinical mutations use Agent Trujillo; direct Supabase use is limited to Auth, approved Realtime invalidations and signed private file transfer.
- Colombia is the default experience and US support is built into locale, units and country-specific content contracts.

---

## Target File Map

```text
src/
├── app/
│   ├── (auth)/sign-in.tsx
│   ├── (app)/(tabs)/index.tsx
│   ├── (app)/select-child.tsx
│   ├── _layout.tsx
│   └── index.tsx
├── screens/
│   ├── sign-in/index.tsx
│   ├── home/index.tsx
│   └── select-child/index.tsx
├── modules/
│   ├── session/
│   └── active-child/
├── ui/
│   ├── provider.tsx
│   ├── button.tsx
│   ├── card.tsx
│   ├── screen.tsx
│   └── text.tsx
├── lib/
│   ├── config/env.ts
│   ├── supabase/client.ts
│   └── transport/
│       ├── api-client.ts
│       ├── errors.ts
│       └── ndjson-stream.ts
├── test/
│   ├── fixtures/backend/
│   └── render.tsx
└── theme/tamagui.config.ts
```

### Task 1: Clean the existing routes-only starter and establish tests

**Files:**
- Modify: `src/app/_layout.tsx`
- Modify: `src/app/index.tsx`
- Delete: `src/app/explore.tsx` after its starter-only behavior is no longer referenced
- Modify: `src/components/animated-icon.web.tsx`
- Modify: `src/constants/theme.ts`
- Create: `src/types/styles.d.ts`
- Create: `src/screens/home/index.tsx`
- Create: `jest.config.js`
- Create: `eslint.config.js`
- Create: `src/test/setup.ts`
- Create: `docs/verification/dependency-audit.md`
- Modify: `package.json`
- Modify: `tsconfig.json`

**Interfaces:**
- Consumes: current clean Expo 57 starter.
- Produces: route shell and reliable unit/component test command.

- [ ] **Step 1: Verify the Expo baseline and read versioned docs**

Run:

```powershell
npx expo --version
npx expo-doctor
npx tsc --noEmit
git status --short
```

Expected baseline: Expo Doctor identifies dependency compatibility; `npx tsc --noEmit` currently reports unresolved type declarations for `animated-icon.module.css` and the `global.css` side-effect import. Record any different failure before proceeding.

- [ ] **Step 2: Install the Expo-compatible test stack**

Run explicitly so `expo lint` does not mutate the project during verification:

```powershell
npx expo install jest-expo
npm install --save-dev jest @types/jest @testing-library/react-native eslint@^9.0.0 eslint-config-expo@~57.0.1
```

Patch `package.json` with `"test": "jest --runInBand"` and `"test:watch": "jest --watch"`.

Create the Expo flat config before the first lint run:

```js
const expoConfig = require("eslint-config-expo/flat");
const { defineConfig } = require("eslint/config");

module.exports = defineConfig([expoConfig]);
```

- [ ] **Step 3: Write a failing root-route test**

```tsx
import { render, screen } from "@testing-library/react-native";
import { HomeScreen } from "@/screens/home";

describe("HomeScreen", () => {
  it("renders the Creciendo product name", () => {
    render(<HomeScreen />);
    expect(screen.getByText("Creciendo")).toBeOnTheScreen();
  });
});
```

- [ ] **Step 4: Run the test and verify failure**

Run: `npm test -- src/screens/home/index.test.tsx`

Expected: FAIL because the screen does not exist.

- [ ] **Step 5: Create `src/app` and the minimal screen**

Keep the existing `src/app` convention and `@/* → ./src/*` alias. `src/app/index.tsx` only imports and renders `HomeScreen`; `_layout.tsx` contains route concerns only. Add narrow declarations for `*.module.css` and CSS side-effect imports that match Expo 57 web behavior, then remove starter-only `explore.tsx` and components only after `rg` proves they have no remaining consumers.

- [ ] **Step 6: Run the foundation checks**

```powershell
npm test -- src/screens/home/index.test.tsx
npm run lint
npx tsc --noEmit
npx expo export --platform web
```

Expected: PASS.

- [ ] **Step 7: Triage the production dependency advisories**

Run `npm audit --omit=dev --json` and document all 26 current advisories by package, dependency path, affected runtime and Expo-57-compatible remediation. Run `npx expo install --check` after any version adjustment. Never use `npm audit fix --force`; a high advisory may remain only with a written non-exploitability rationale and release-owner acceptance.

- [ ] **Step 8: Commit route structure**

```powershell
git add -A -- src package.json package-lock.json tsconfig.json jest.config.js eslint.config.js docs/verification/dependency-audit.md
git commit -m "chore: establish Expo 57 app structure"
```

### Task 2: Validate Tamagui and create the UI interface

**Files:**
- Create: `src/theme/tamagui.config.ts`
- Create: `src/ui/provider.tsx`
- Create: `src/ui/button.tsx`
- Create: `src/ui/card.tsx`
- Create: `src/ui/screen.tsx`
- Create: `src/ui/text.tsx`
- Test: `src/ui/button.test.tsx`
- Modify: `src/app/_layout.tsx`

**Interfaces:**
- Consumes: Expo 57 React 19/New Architecture runtime.
- Produces: Creciendo UI primitives; callers never import Tamagui directly.

- [ ] **Step 1: Install the official zero-config Tamagui packages**

Run:

```powershell
npm install tamagui @tamagui/config
```

Do not add the compiler or Metro plugin in this spike; Tamagui 2 documents full runtime support without bundler configuration.

- [ ] **Step 2: Write the failing accessible button test**

```tsx
import { fireEvent, render, screen } from "@testing-library/react-native";
import { Button } from "./button";

it("exposes its label and invokes one press", () => {
  const onPress = jest.fn();
  render(<Button onPress={onPress}>Continuar</Button>);
  fireEvent.press(screen.getByRole("button", { name: "Continuar" }));
  expect(onPress).toHaveBeenCalledTimes(1);
});
```

- [ ] **Step 3: Verify the test fails**

Run: `npm test -- src/ui/button.test.tsx`

Expected: FAIL because the UI module does not exist.

- [ ] **Step 4: Create typed tokens and provider**

```ts
import { defaultConfig } from "@tamagui/config/v5";
import { createTamagui } from "tamagui";

export const tamaguiConfig = createTamagui(defaultConfig);
export type TamaguiConfig = typeof tamaguiConfig;

declare module "tamagui" {
  interface TamaguiCustomConfig extends TamaguiConfig {}
}
```

Wrap the root with `TamaguiProvider`, use `defaultTheme="light"`, respect system color scheme, and expose only Creciendo primitives with semantic variants.

- [ ] **Step 5: Verify native and web compatibility**

```powershell
npm test -- src/ui/button.test.tsx
npm run lint
npx tsc --noEmit
npx expo export --platform web
npx expo export --platform ios
npx expo export --platform android
```

Expected: all commands pass without patches. If Tamagui fails this gate, stop and amend ADR 0002 with evidence before installing another design system.

- [ ] **Step 6: Check accessibility manually in a development build**

Verify Dynamic Type, dark mode, screen reader label, 44×44 point hit target and reduced motion on iOS and Android.

- [ ] **Step 7: Commit the UI interface**

```powershell
git add src/ui src/theme src/app/_layout.tsx package.json package-lock.json
git commit -m "feat: add accessible Creciendo design system"
```

### Task 3: Add validated configuration and Supabase Auth

**Files:**
- Create: `src/lib/config/env.ts`
- Create: `src/lib/supabase/client.ts`
- Create: `src/modules/session/types.ts`
- Create: `src/modules/session/session-provider.tsx`
- Create: `src/modules/session/use-session.ts`
- Create: `src/modules/session/secure-storage.ts`
- Test: `src/modules/session/session-provider.test.tsx`
- Create: `.env.example`

**Interfaces:**
- Consumes: `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, `EXPO_PUBLIC_AGENT_URL`.
- Produces: `{ status, tutor, accessToken, signIn, signOut }` through `useSession()`.

- [ ] **Step 1: Install compatible dependencies**

```powershell
npx expo install expo-secure-store react-native-url-polyfill
npm install @supabase/supabase-js zod
```

- [ ] **Step 2: Write failing restore/logout tests**

Cover loading → authenticated, invalid refresh → anonymous, logout clearing SecureStore, and a second tutor never seeing the first tutor's cache.

```tsx
it("clears secure auth and child state on sign out", async () => {
  const harness = renderSession({ initialUser: "guardian-a" });
  await harness.signOut();
  expect(harness.secureStorage.removeItem).toHaveBeenCalled();
  expect(harness.queryCache.clear).toHaveBeenCalled();
  expect(harness.activeChild.clear).toHaveBeenCalled();
});
```

- [ ] **Step 3: Verify tests fail**

Run: `npm test -- src/modules/session/session-provider.test.tsx`

Expected: FAIL because the session module does not exist.

- [ ] **Step 4: Validate public configuration at startup**

Use a Zod schema requiring HTTPS in non-development builds. `.env.example` contains variable names and sample non-secret values only. Reject any variable name containing `SERVICE_ROLE`, `STRIPE_SECRET`, `OPENROUTER_API_KEY` or `GOOGLE_GENERATIVE_AI_API_KEY` from the public configuration module.

- [ ] **Step 5: Implement Auth with SecureStore adapter**

Create one Supabase client with persistence enabled, refresh enabled and URL polyfill imported once. `signOut` cancels requests, closes streams, clears TanStack Query, removes active-child state and deletes local notification state tied to the tutor.

- [ ] **Step 6: Run tests and checks**

```powershell
npm test -- src/modules/session/session-provider.test.tsx
npm run lint
npx tsc --noEmit
```

Expected: PASS.

- [ ] **Step 7: Commit Auth foundation**

```powershell
git add src/lib src/modules/session .env.example package.json package-lock.json
git commit -m "feat: add secure tutor authentication"
```

### Task 4: Implement typed HTTP and NDJSON transport

**Files:**
- Create: `src/lib/transport/errors.ts`
- Create: `src/lib/transport/api-client.ts`
- Create: `src/lib/transport/ndjson-stream.ts`
- Test: `src/lib/transport/api-client.test.ts`
- Test: `src/lib/transport/ndjson-stream.test.ts`
- Create: `src/test/fixtures/backend/child-context.success.json`
- Create: `src/test/fixtures/backend/errors.child-context-forbidden.json`
- Create: `src/test/fixtures/backend/chat-stream.normal.ndjson`
- Create: `src/test/fixtures/backend/chat-stream.urgent.ndjson`

**Interfaces:**
- Consumes: bearer provider, child-context provider and Agent Trujillo contract fixtures.
- Produces: `request`, `command` and `streamChat` methods with parsed results and safe errors.

- [ ] **Step 1: Install server-state dependency**

Run: `npm install @tanstack/react-query`

- [ ] **Step 2: Copy synthetic fixtures from the backend contract commit**

Record the backend commit hash in the fixture README. Do not copy production payloads or real conversations.

- [ ] **Step 3: Write failing chunk-boundary tests**

```ts
it("parses NDJSON split across arbitrary byte chunks", async () => {
  const chunks = ["{\"sequence\":1,\"type\":\"text-", "delta\",\"delta\":\"Hola\"}\n"];
  const events = await collect(streamNdjson(fromChunks(chunks), chatEventSchema));
  expect(events).toEqual([{ sequence: 1, type: "text-delta", delta: "Hola" }]);
});
```

Also test malformed JSON, schema mismatch, UTF-8 split, cancellation, reconnection from sequence and an urgent fixture with no actions.

- [ ] **Step 4: Verify tests fail**

Run: `npm test -- src/lib/transport`

Expected: FAIL because transport does not exist.

- [ ] **Step 5: Implement the small transport interface**

```ts
export interface AgentClient {
  request<T>(path: string, schema: z.ZodType<T>): Promise<T>;
  command<TInput, TOutput>(path: string, input: TInput, schema: z.ZodType<TOutput>): Promise<TOutput>;
  streamChat(input: StreamChatInput): AsyncIterable<ChatStreamEvent>;
}
```

Resolve bearer and child context before every request/reconnect. Set manual redirect policy where React Native supports it, require HTTPS outside local development, attach idempotency keys to commands and parse only known error codes.

- [ ] **Step 6: Run contract tests**

```powershell
npm test -- src/lib/transport
npm run lint
npx tsc --noEmit
```

Expected: PASS.

- [ ] **Step 7: Commit transport**

```powershell
git add src/lib/transport src/test/fixtures package.json package-lock.json
git commit -m "feat: consume Agent Trujillo contracts"
```

### Task 5: Add the active-child module

**Files:**
- Create: `src/modules/active-child/types.ts`
- Create: `src/modules/active-child/active-child-provider.tsx`
- Create: `src/modules/active-child/use-active-child.ts`
- Create: `src/modules/active-child/repository.ts`
- Test: `src/modules/active-child/active-child-provider.test.tsx`

**Interfaces:**
- Consumes: authenticated `AgentClient` and accessible-child summary list.
- Produces: `{ status, child, contextToken, selectChild, clear }`.

- [ ] **Step 1: Write failing sibling-isolation tests**

```tsx
it("cancels child A work before exposing child B", async () => {
  const harness = renderActiveChild({ initialChild: "child-a" });
  await harness.selectChild("child-b");
  expect(harness.cancelStreams).toHaveBeenCalledWith("child-a");
  expect(harness.removeQueries).toHaveBeenCalledWith(expect.objectContaining({ childId: "child-a" }));
  expect(harness.currentChild()).toBe("child-b");
});
```

Also cover forbidden selection, expired context renewal, logout, app resume and selection during an active chat stream.

- [ ] **Step 2: Verify tests fail**

Run: `npm test -- src/modules/active-child`

Expected: FAIL.

- [ ] **Step 3: Implement selection as an atomic transition**

Set status to `switching`, cancel old requests/streams, clear old child cache, request `/v1/child-contexts`, then expose the new child and token together. On failure expose neither child data nor the rejected token.

- [ ] **Step 4: Run tests and typecheck**

```powershell
npm test -- src/modules/active-child
npx tsc --noEmit
```

Expected: PASS.

- [ ] **Step 5: Commit active-child isolation**

```powershell
git add src/modules/active-child
git commit -m "feat: isolate the active child context"
```

### Task 6: Build protected routes and foundation screens

**Files:**
- Create: `src/app/(auth)/sign-in.tsx`
- Create: `src/app/(app)/_layout.tsx`
- Create: `src/app/(app)/select-child.tsx`
- Create: `src/app/(app)/(tabs)/index.tsx`
- Create: `src/screens/sign-in/index.tsx`
- Create: `src/screens/select-child/index.tsx`
- Modify: `src/screens/home/index.tsx`
- Test: `src/screens/select-child/index.test.tsx`
- Test: `src/app/routing.test.tsx`

**Interfaces:**
- Consumes: session, active-child, UI primitives and dashboard query.
- Produces: authenticated navigation shell with explicit child identity.

- [ ] **Step 1: Write failing routing tests**

Test anonymous → sign-in, authenticated without child → selector, authorized child → home, revoked child → selector, and logout → no previous content.

- [ ] **Step 2: Verify tests fail**

Run: `npm test -- src/app/routing.test.tsx src/screens/select-child/index.test.tsx`

Expected: FAIL.

- [ ] **Step 3: Implement thin route files**

Routes read navigation params and render screens only. Providers live at the root in this order: UI, Query, Session, ActiveChild. The protected layout waits for session restoration before redirecting.

- [ ] **Step 4: Implement foundation screens**

Sign-in uses generic errors; selector identifies each child without sensitive detail on the lock/app switcher; home always displays the active child's name and country pack. Add persistent copy that Agent Trujillo offers orientation and recommends consultation with a pediatrician.

- [ ] **Step 5: Run route, accessibility and export checks**

```powershell
npm test -- src/app src/screens
npm run lint
npx tsc --noEmit
npx expo export --platform web
```

Expected: PASS.

- [ ] **Step 6: Commit the secure shell**

```powershell
git add src/app src/screens
git commit -m "feat: add protected Creciendo shell"
```

### Task 7: Complete development-build verification

**Files:**
- Create: `eas.json`
- Modify: `app.json`
- Create: `docs/verification/mobile-foundation.md`
- Modify: `README.md`

**Interfaces:**
- Consumes: complete foundation and backend synthetic fixtures/development endpoint.
- Produces: reproducible evidence on iOS and Android.

- [ ] **Step 1: Install and configure the development client**

Run: `npx expo install expo-dev-client`

Add development and preview profiles to `eas.json`; keep production signing/submission outside this foundation task.

- [ ] **Step 2: Run automated verification**

```powershell
npm test
npm run lint
npx tsc --noEmit
npx expo-doctor
npx expo export --platform ios
npx expo export --platform android
npx expo export --platform web
git diff --check
```

Expected: every command exits 0.

- [ ] **Step 3: Verify device scenarios**

On iOS and Android development builds record outcomes for login, token restore, forbidden child, rapid sibling switching, stream disconnect/reconnect, logout cleanup, dark mode, large text and screen reader navigation.

- [ ] **Step 4: Scan the bundle and logs**

Search built artifacts/logs for service role identifiers, model keys, Stripe secrets, real clinical fixtures, auth tokens and raw chat content. Every match must be removed or proven to be a variable name without a value.

- [ ] **Step 5: Update verification evidence and README**

Record device/OS/build IDs, commands, pass/fail, known non-clinical limitations and backend contract commit. Do not state production readiness.

- [ ] **Step 6: Commit the foundation gate**

```powershell
git add app.json eas.json docs/verification README.md package.json package-lock.json
git commit -m "test: verify Creciendo mobile foundation"
```

## Completion Evidence

The mobile foundation is complete only when the route structure, Tamagui gate, Auth cleanup, typed transport, active-child isolation, protected routes, exports and iOS/Android development-build scenarios pass. Clinical feature screens begin only after their matching deterministic backend module and approved package are available.
