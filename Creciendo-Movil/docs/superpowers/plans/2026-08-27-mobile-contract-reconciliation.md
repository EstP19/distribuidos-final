# Mobile Contract Reconciliation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the mobile app unable to present fabricated clinical success, while establishing a verified session/child-scope foundation and a repeatable contract gate for every product module.

**Architecture:** Thin Expo Router routes call deep domain interfaces. Platform code owns authentication, the approved `/creciendo/v1` transport, runtime response validation, cancellation, idempotency, scoped cache keys, and cleanup. Domains with no current backend contract return explicit `unavailable` or `blocked` states; they do not create local canonical records or call generic Supabase tables.

**Tech Stack:** Expo SDK 57.0.16, React Native 0.86.2, React 19.2.3, Expo Router 57.0.16, strict TypeScript, Jest 29.7 with `jest-expo`, React Native Testing Library, Supabase Auth, and the versioned Agent Trujillo HTTP/NDJSON contract.

**Spec:** `docs/superpowers/specs/2026-08-27-mobile-contract-reconciliation-design.md`

## Global Constraints

- `AgentTrujillo` is authoritative for clinical commands, rules, authorization, and persistence.
- The mobile app consumes only the public `/creciendo/v1` interface; `/eve/v1/*` is not a mobile route.
- Screens use deep module interfaces, never Supabase Database, Stripe, StoreKit, or Google Billing directly.
- Every mutating command carries a stable `idempotencyKey` inside the versioned JSON body.
- The client never calculates age correction, Z-scores, percentiles, vaccine eligibility, medication limits, or clinical rules.
- Changing child cancels requests, streams, confirmations, forms, and subscriptions from the previous child before new data appears.
- Clinical data, conversation text, names, child IDs, and documents stay out of logs, analytics, crash breadcrumbs, filenames, and lock-screen notification text.
- Missing data, rules, authorization, connectivity, or providers produce a safe error, abstention, or professional recommendation—not invented output.
- The app is native-only for iOS and Android; web export is not acceptance evidence.
- Do not modify `.env`, `.env.*`, credentials, signing material, generated `ios/` or `android/`, `node_modules/`, or unrelated user changes.
- Every task uses failing-test-first development, focused tests, typecheck, lint, and the platform checks applicable to its files.
- No task creates backend migrations, Supabase DDL, remote endpoints, store submissions, purchases, deployments, or production mutations.

## File and responsibility map

The plan is divided into independently reviewable gates. The first gate corrects the ledger and shared boundaries. The next gate proves session and child isolation. Domain tasks then quarantine false-success behavior and only enable a real write path when an external contract is present. Chat is the first domain with an existing public backend contract. Quality and commerce remain final gates.

| Area | Files to create or modify | Responsibility |
|---|---|---|
| Contract ledger | `scripts/verify-mobile-contract-status.mjs`, `tests/architecture/mobile-contract-status.test.ts`, `docs/architecture/mobile-module-contract-status.md`, `ROADMAP.md` | Reconcile leaf status, external contracts, implementation evidence, and safe module availability. |
| Platform boundary | `src/modules/platform/agent-contract.ts`, `http-client.ts`, `api-errors.ts`, `command-envelope.ts`, `query-keys.ts`, `cancellation-registry.ts`, `mock-transport.ts` and their tests | Permit only approved routes, parse versioned errors, preserve idempotency, scope cache keys, and cancel stale work. |
| Auth/session | `src/modules/session/supabase-auth-client.ts`, `protected-route-groups.ts`, `logout-transaction.ts`, `src/app/_layout.tsx`, `src/app/index.tsx`, `src/app/(app)/_layout.tsx` and tests | Restore authenticated state, enforce route protection, and clean sensitive state on logout/revocation. |
| Active child | `src/modules/dashboard/child-context-client.ts`, `active-child-state.ts`, `scope-switch-transaction.ts`, `dashboard-client.ts` and tests | Request the opaque backend context, switch atomically, and reject stale projections. |
| Unsupported domains | Onboarding, children, dashboard, documents, growth, immunization, medication, development, and nutrition domain clients/routes/tests | Replace fabricated records and direct clinical access with explicit unavailable/blocked states until a contract exists. |
| Chat | `src/modules/chat/chat-contracts.ts`, `create-chat-session.ts`, `send-message.ts`, `chat-stream-adapter.ts`, `stream-cancel.ts`, `stream-resume.ts` and tests | Match the five canonical Agent Trujillo operations, token rotation, NDJSON resume, and red-flag safety behavior. |
| Route inventory | `src/app/(app)/development/index.tsx`, `src/app/(app)/nutrition/index.tsx`, route tests | Ensure navigation points only to real native routes and remains thin. |
| Quality | `src/modules/quality/*` synthetic journey/isolation files, architecture tests, security tests | Replace always-true evidence with assertions that can fail on leakage or fabricated success. |

## Task 1: Reconcile the roadmap and publish the module contract matrix

**Files:**
- Create: `scripts/verify-mobile-contract-status.mjs`
- Create: `tests/architecture/mobile-contract-status.test.ts`
- Create: `docs/architecture/mobile-module-contract-status.md`
- Modify: `ROADMAP.md`
- Read: `AGENTS.md`, `ROADMAP.md`, `roadmap/README.md`, every module `README.md`, each leaf frontmatter, `docs/architecture/mobile.md`, and `C:/Users/ACER/Documents/OIDUTS-88/projects/AgentTrujillo/docs/integration/mobile-contract.md`

**Interfaces:**
- `export async function runContractStatusAudit(repoRoot: string): Promise<ContractStatusReport>` is the script/test entry point.
- Produces a JSON report with `{ leafId, module, declaredStatus, evidenceStatus, contractStatus, recommendedStatus, reasons[] }` for every indexed `CR-*` leaf.
- Produces a module matrix with `{ module, authority, publicRoutes, writeCapability, availability, blockers[] }`.
- Exits nonzero when a completed leaf lacks a commit/evidence record, when a leaf references an unresolved local dependency, or when a claimed mobile route is outside `/creciendo/v1`.

- [ ] **Step 1: Write the failing audit tests.** Assert that the current report detects at least the stale leaf statuses, the ledger/code mismatch, the unsupported clinical CRUD capabilities, the tracked `.env` scope violation, and the existence of exactly five public Agent Trujillo operations.

```js
test('does not treat a declared completed leaf without fresh evidence as completed', async () => {
  const report = await runContractStatusAudit(repoRoot);
  expect(report.leaves.find((leaf) => leaf.leafId === 'CR-08-20')).toMatchObject({
    recommendedStatus: 'blocked',
  });
});

test('marks unsupported clinical CRUD as unavailable instead of confirmed', async () => {
  const report = await runContractStatusAudit(repoRoot);
  expect(report.modules.find((module) => module.module === '08-anthropometry-and-growth'))
    .toMatchObject({ availability: 'blocked' });
});
```

- [ ] **Step 2: Run the focused test to verify it fails.**

Run: `npm test -- --runInBand tests/architecture/mobile-contract-status.test.ts`

Expected: FAIL because the audit script and report do not exist.

- [ ] **Step 3: Implement the audit.** Parse frontmatter without executing repository code. Treat a leaf as eligible for `completed` only when its declared status is `completed`, its commit evidence is present, its dependencies are completed, its `external_dependencies` are satisfied in the named repository, and its allowed files match the implementation diff. Classify missing Agent Trujillo routes as `blocked`, not `pending`.

```js
const PUBLIC_AGENT_OPERATIONS = new Set([
  'POST /creciendo/v1/child-context',
  'POST /creciendo/v1/sessions',
  'POST /creciendo/v1/sessions/{sessionId}/messages',
  'GET /creciendo/v1/sessions/{sessionId}/stream',
  'POST /creciendo/v1/sessions/{sessionId}/cancel',
]);

function recommendedStatus(leaf, evidence, contract) {
  if (contract === 'missing') return 'blocked';
  if (leaf.status === 'completed' && evidence.fresh && evidence.dependenciesComplete) {
    return 'completed';
  }
  return 'pending';
}
```

- [ ] **Step 4: Generate the human-readable matrix.** Record each module’s authority, public route coverage, mutation capability, offline policy, and exact blocker. Include the rule that modules 05, 07, 08, 09, 10, and 11 cannot confirm clinical persistence under the current public contract.

- [ ] **Step 5: Run the focused tests and static verifiers.**

Run: `npm test -- --runInBand tests/architecture/mobile-contract-status.test.ts`

Expected: PASS with the current repository’s known blockers explicitly reported.

Run: `node scripts/verify-mobile-contract-status.mjs`

Expected: a nonzero audit exit while stale completion claims or tracked forbidden files remain; output names each reason without exposing secrets or clinical values.

- [ ] **Step 6: Update `ROADMAP.md` from evidence.** Remove stale completion claims or mark them `blocked` with the exact contract/evidence reason. Do not mark a leaf completed merely because its tests are present. Keep the pre-existing `.env` user change untouched and record it as a repository scope blocker.

- [ ] **Step 7: Commit the ledger gate.**

```bash
git add scripts/verify-mobile-contract-status.mjs tests/architecture/mobile-contract-status.test.ts docs/architecture/mobile-module-contract-status.md ROADMAP.md
git diff --cached --check
git commit -m "docs: reconcile mobile module contract status"
```

## Task 2: Enforce the canonical transport and safe command boundary

**Files:**
- Create: `src/modules/platform/agent-contract.ts`
- Modify: `src/modules/platform/http-client.ts`
- Modify: `src/modules/platform/api-errors.ts`
- Modify: `src/modules/platform/command-envelope.ts`
- Modify: `src/modules/platform/query-keys.ts`
- Modify: `src/modules/platform/cancellation-registry.ts`
- Modify: `src/modules/platform/mock-transport.ts`
- Test: the corresponding `src/modules/platform/*.test.ts` files plus `tests/architecture/mobile-contract-status.test.ts`

**Interfaces:**
- `type ModuleAvailability = 'confirmed' | 'pending' | 'unavailable' | 'blocked'`.
- `interface AgentOperation { method: 'GET' | 'POST'; path: string; bodyRequired: boolean; idempotent: boolean }`.
- `const AGENT_OPERATIONS: Readonly<Record<string, AgentOperation>>` contains only the five canonical operations from Task 1.
- `requestOperation<T>(operation: AgentOperation, options: { token: string; body?: unknown; signal?: AbortSignal; parse: (value: unknown) => T; idempotencyKey?: string }): Promise<T>` rejects unregistered paths and malformed responses.
- `createCommandEnvelope` preserves a caller-supplied key and refuses empty guardian, care-space, or child scope.

- [ ] **Step 1: Add failing tests for forbidden routes, body idempotency, malformed version, and stale cancellation.**

```ts
it('rejects a route outside the canonical Agent Trujillo surface', async () => {
  await expect(client.post('/api/v1/growth/measurements', {})).rejects.toMatchObject({
    code: 'CONTRACT_UNAVAILABLE',
  });
});

it('requires the idempotency field in a mutating versioned body', async () => {
  await expect(sendVersionedCommand({ version: 'v1', payload: {} })).rejects.toMatchObject({
    code: 'VALIDATION_FAILED',
  });
});
```

- [ ] **Step 2: Run the platform tests and capture the failing output.**

Run: `npm test -- --runInBand src/modules/platform/http-client.test.ts src/modules/platform/command-envelope.test.ts`

Expected: FAIL because the current client accepts generic `GET`, `PUT`, and `DELETE` paths and does not validate the versioned body contract.

- [ ] **Step 3: Implement the allowlisted operation boundary.** Replace arbitrary clinical path construction with operation constants. Keep generic HTTP mechanics private to the platform module. Put `idempotencyKey` in JSON and permit the header only as compatibility metadata; never treat the header as authority.

```ts
export const AGENT_OPERATIONS = {
  childContext: { method: 'POST', path: '/creciendo/v1/child-context', bodyRequired: true, idempotent: false },
  createSession: { method: 'POST', path: '/creciendo/v1/sessions', bodyRequired: true, idempotent: true },
  sendMessage: { method: 'POST', path: '/creciendo/v1/sessions/{sessionId}/messages', bodyRequired: true, idempotent: true },
  stream: { method: 'GET', path: '/creciendo/v1/sessions/{sessionId}/stream', bodyRequired: false, idempotent: false },
  cancel: { method: 'POST', path: '/creciendo/v1/sessions/{sessionId}/cancel', bodyRequired: true, idempotent: true },
} as const;
```

- [ ] **Step 4: Normalize safe errors.** Add `CONTRACT_UNAVAILABLE`, `MALFORMED_RESPONSE`, `CONFLICT`, and `ABSTENTION` without exposing server internals. Parse only whitelisted error fields (`version`, `code`, `message`, `requestId`, `details`) and redact identifiers from diagnostics.

- [ ] **Step 5: Run focused platform tests and typecheck.**

Run: `npm test -- --runInBand src/modules/platform/*.test.ts`

Expected: PASS with explicit failures for unregistered routes and malformed responses.

Run: `npm run typecheck`

Expected: PASS after dependencies are available; if dependencies are absent, record the exact exit code and do not claim completion.

- [ ] **Step 6: Commit the platform boundary.**

```bash
git add src/modules/platform tests/architecture/mobile-contract-status.test.ts
git diff --cached --check
git commit -m "feat(platform): enforce canonical mobile transport"
```

## Task 3: Prove Auth lifecycle and protected route enforcement

**Files:**
- Modify: `src/modules/session/supabase-auth-client.ts`
- Modify: `src/modules/session/protected-route-groups.ts`
- Modify: `src/modules/session/logout-transaction.ts`
- Modify: `src/app/_layout.tsx`
- Modify: `src/app/index.tsx`
- Create: `src/app/(app)/_layout.tsx`
- Test: `src/modules/session/supabase-auth-client.test.ts`, `session-state-machine.test.ts`, `logout-transaction.test.ts`, `protected-route-groups.test.ts`, `tests/config/development-build.test.ts`

**Interfaces:**
- `CreciendoSupabaseAuthClient.restoreSession(): Promise<AuthState>` loads secure persisted state and returns `loading`, `authenticated`, `unauthenticated`, or `expired`.
- `CreciendoSupabaseAuthClient.onAuthStateChange(listener): () => void` emits only sanitized state transitions.
- `logoutTransaction({ auth, childContext, cancellation, cache, drafts, temporaryFiles, reminders }): Promise<void>` completes cleanup in order before navigation.
- `resolveProtectedRoute(authState: AuthState, activeChild: ActiveChildScope | null): 'loading' | 'auth' | 'onboarding' | 'app'` makes root routing depend on restored auth state, not a synchronous in-memory read.

- [ ] **Step 1: Write failing lifecycle tests.** Cover cold launch restoration, foreground refresh, token expiry, revocation, logout cleanup, and route protection while restoration is pending.

```ts
it('does not route into the app before persisted auth restoration completes', async () => {
  const state = await resolveRootRoute({ auth: delayedAuthState('loading'), activeChild: null });
  expect(state).toBe('loading');
});

it('clears clinical layers before exposing the sign-in route after logout', async () => {
  await logoutTransaction(fixtures);
  expect(fixtures.cancellation.activeCount()).toBe(0);
  expect(fixtures.cache.size()).toBe(0);
  expect(fixtures.activeChild.get()).toBeNull();
});
```

- [ ] **Step 2: Run the focused session tests and verify failure.**

Run: `npm test -- --runInBand src/modules/session/*.test.ts`

Expected: FAIL on restoration and route-protection cases that the current in-memory client cannot satisfy.

- [ ] **Step 3: Implement secure restoration and subscription.** Use the existing Expo 57-compatible secure storage boundary, restore before rendering protected routes, subscribe to auth changes, and route token refresh failures to the session-expired state. Do not log tokens or user identifiers.

- [ ] **Step 4: Add the protected `(app)` layout.** The layout must render children only for an authenticated state and redirect expired/unauthenticated states to the approved auth routes. The root route must not decide access from a route parameter or active child ID.

- [ ] **Step 5: Implement ordered logout cleanup.** Cancel all registered work, invalidate context, clear scoped query data and drafts, remove temporary document files and reminders, then sign out and navigate. A cleanup failure must keep the app in a safe signed-out state and report only a generic error.

- [ ] **Step 6: Run tests and static checks.**

Run: `npm test -- --runInBand src/modules/session/*.test.ts tests/config/development-build.test.ts`

Expected: PASS.

Run: `node scripts/verify-native-only.mjs; node scripts/verify-routes-only.mjs`

Expected: PASS with no web surface introduced.

- [ ] **Step 7: Commit the session gate.**

```bash
git add src/modules/session src/app/_layout.tsx src/app/index.tsx "src/app/(app)/_layout.tsx" tests/config/development-build.test.ts
git diff --cached --check
git commit -m "feat(session): enforce restored auth and protected routes"
```

## Task 4: Implement atomic active-child context and stale-work rejection

**Files:**
- Modify: `src/modules/dashboard/child-context-client.ts`
- Modify: `src/modules/dashboard/active-child-state.ts`
- Modify: `src/modules/dashboard/scope-switch-transaction.ts`
- Modify: `src/modules/dashboard/dashboard-client.ts`
- Modify: `src/modules/dashboard/dashboard-invalidations.ts`
- Test: all corresponding dashboard tests and `src/modules/chat/chat-child-switch.test.ts`

**Interfaces:**
- `acquireChildContext({ accessToken, childId, signal }): Promise<AcquireChildContextResult>` calls only `POST /creciendo/v1/child-context` and accepts the opaque signed response after runtime validation.
- `switchActiveChild(nextScope, acquireContext): Promise<ScopeSwitchResult>` returns `loading`, `success`, or a safe error and commits the new scope only after context acquisition succeeds.
- `isCurrentScope(scopeVersion): boolean` rejects late responses from the previous child.
- `clearActiveChild(reason): Promise<void>` cancels work, removes context token, clears scoped cache, and removes active child state.

- [ ] **Step 1: Write failing tests for fabricated context rejection and atomic switching.**

```ts
it('does not accept a locally shaped token as a signed child context', async () => {
  const result = await client.acquireChildContext({ accessToken: 'jwt', childId: 'child-1' });
  expect(result).toMatchObject({ status: 'error', code: 'MALFORMED_RESPONSE' });
});

it('keeps the old scope visible until the next opaque context is validated', async () => {
  const result = await switchActiveChild(nextChild, delayedContextResponse);
  expect(result.status).toBe('success');
  expect(activeChild.get()).toEqual(nextChild);
});
```

- [ ] **Step 2: Run the focused dashboard tests and verify failure.**

Run: `npm test -- --runInBand src/modules/dashboard/*.test.ts src/modules/chat/chat-child-switch.test.ts`

Expected: FAIL because the current client fabricates a token and hardcodes a child name.

- [ ] **Step 3: Implement the real context request and response schema.** Send the selected child reference with the authenticated JWT, validate the signed opaque token and expiry, never persist it in a URL/log, and discard it on authorization failure or revocation.

- [ ] **Step 4: Implement the switch transaction.** Cancel old child tasks before new data becomes visible, increment a scope version, clear old query keys, acquire the new context, then commit the new scope. A failed acquisition leaves no partially committed new child context.

- [ ] **Step 5: Gate dashboard reads.** Until the backend exposes an authorized dashboard projection, return `unavailable` rather than hardcoded age, growth, vaccine, medication, or development values. Keep the context header usable for the chat contract only.

- [ ] **Step 6: Run focused tests and commit.**

Run: `npm test -- --runInBand src/modules/dashboard/*.test.ts src/modules/chat/chat-child-switch.test.ts`

Expected: PASS.

```bash
git add src/modules/dashboard src/modules/chat/chat-child-switch.test.ts
git diff --cached --check
git commit -m "feat(child-scope): enforce opaque context and atomic switching"
```

## Task 5: Quarantine onboarding, children, documents, and unsupported clinical writes

**Files:**
- Modify: `src/modules/onboarding/onboarding-submit.ts`, `src/modules/onboarding/onboarding-submit.test.ts`
- Modify: `src/modules/onboarding/add-sibling-flow.ts`, `src/modules/onboarding/add-sibling-flow.test.ts`
- Modify: `src/modules/documents/upload-ticket-client.ts`, `src/modules/documents/signed-download-client.ts`, their tests
- Modify: `src/modules/growth/measurement-submit.ts`, `src/modules/growth/growth-store.ts`, their tests
- Modify: `src/modules/immunization/administration-submit.ts`, `src/modules/immunization/immunization-card-request.ts`, their tests
- Modify: `src/modules/medication/plan-submit.ts`, `src/modules/medication/mark-taken.ts`, `src/modules/medication/intake-outbox.ts`, their tests
- Modify: `src/modules/development/edit-delete-observation.ts`, `src/modules/development/observation-flow.ts`, their tests
- Modify: `src/modules/nutrition/nutrition-context.ts`, `src/modules/nutrition/nutrition-contracts.ts`, their tests
- Modify: affected routes under `src/app/(onboarding)`, `src/app/(app)/children`, `src/app/(app)/documents`, `src/app/(app)/growth`, `src/app/(app)/immunization`, `src/app/(app)/medication`, `src/app/(app)/development`, and `src/app/(app)/nutrition`

**Interfaces:**
- Every unsupported domain command returns `Promise<DomainResult>` where `DomainResult` is `{ status: 'unavailable' | 'blocked'; code: 'CONTRACT_UNAVAILABLE' | 'AUTHORITY_REQUIRED'; message: string }`.
- No unsupported command returns a generated ID, fake upload URL, fabricated clinical evaluation, in-memory “persisted” entity, or optimistic canonical record.
- `NutritionContext` requires an authorized backend projection; a child ID, age, country, or allergy passed by a route is presentation input only.

- [ ] **Step 1: Add failing negative tests for each false-success path.** Assert that default clients do not return `success`, that growth never returns hardcoded percentile/Z-score values, that document clients never return fake URLs, that medication intake is not reported persisted from an in-memory array, and that onboarding does not expose generated care-space/child IDs.

```ts
it('returns contract unavailable instead of fabricating a measurement', async () => {
  await expect(submitMeasurement(input)).resolves.toMatchObject({
    status: 'blocked',
    code: 'CONTRACT_UNAVAILABLE',
  });
});

it('never treats a local intake queue as backend persistence', async () => {
  const result = await markTaken(input);
  expect(result.status).not.toBe('confirmed');
});
```

- [ ] **Step 2: Run the domain tests and capture failures.**

Run: `npm test -- --runInBand src/modules/onboarding src/modules/documents src/modules/growth src/modules/immunization src/modules/medication src/modules/development src/modules/nutrition`

Expected: FAIL on existing mock success and local-persistence assertions.

- [ ] **Step 3: Replace mock defaults with explicit capability results.** Preserve form drafts only where the leaf permits `local_draft`; label them as drafts, scope them to guardian/care-space/child when a child exists, and never render them as confirmed clinical records. Stop background sync paths that swallow failure after showing success.

- [ ] **Step 4: Remove direct clinical Supabase reads/writes.** Route every domain operation through its module boundary. If no approved remote operation exists, return `blocked` and render the module’s safe unavailable state. Do not add replacement `/api/v1` endpoints.

- [ ] **Step 5: Add UI assertions.** Verify that onboarding, growth, immunization, medication, development, documents, and nutrition screens display a safe unavailable or draft state, never sample child data, never display hardcoded clinical values, and never claim persistence after a failed request.

- [ ] **Step 6: Run focused tests and commit this quarantine as one coherent safety change.**

Run: `npm test -- --runInBand src/modules/onboarding src/modules/documents src/modules/growth src/modules/immunization src/modules/medication src/modules/development src/modules/nutrition`

Expected: PASS with all unsupported commands explicitly blocked/unavailable.

```bash
git add src/modules/onboarding src/modules/documents src/modules/growth src/modules/immunization src/modules/medication src/modules/development src/modules/nutrition "src/app/(onboarding)" "src/app/(app)/children" "src/app/(app)/documents" "src/app/(app)/growth" "src/app/(app)/immunization" "src/app/(app)/medication" "src/app/(app)/development" "src/app/(app)/nutrition"
git diff --cached --check
git commit -m "fix(domains): block unsupported fabricated persistence"
```

## Task 6: Align chat with the current Agent Trujillo contract

**Files:**
- Modify: `src/modules/chat/chat-contracts.ts`
- Modify: `src/modules/chat/create-chat-session.ts`
- Modify: `src/modules/chat/send-message.ts`
- Modify: `src/modules/chat/chat-stream-adapter.ts`
- Modify: `src/modules/chat/stream-cancel.ts`
- Modify: `src/modules/chat/stream-resume.ts`
- Modify: `src/app/(app)/chat/new.tsx`
- Test: all chat contract, session, send, stream, cancel, resume, child-switch, and integration tests

**Interfaces:**
- `createChatSession({ accessToken, childContextToken, firstMessage, idempotencyKey, signal }): Promise<ChatSessionResult>` sends `childContextToken` once in the JSON body to `POST /creciendo/v1/sessions`.
- `sendMessage({ accessToken, sessionId, continuationToken, message, idempotencyKey, signal }): Promise<SendMessageResult>` sends the rotated continuation token and idempotency key in JSON to the message route.
- `streamChat({ accessToken, sessionId, continuationToken, lastEventId, signal }): AsyncIterable<ChatStreamEvent>` sends `X-Continuation-Token` and `Last-Event-ID`, validates each NDJSON event, and rejects unknown event kinds.
- `cancelChat({ accessToken, sessionId, continuationToken, idempotencyKey }): Promise<CancelResult>` sends the rotated continuation token and idempotency key in JSON.

- [ ] **Step 1: Write failing contract tests.** Cover exact paths, body fields, token rotation, stable idempotency across retries, `Last-Event-ID`, ordered terminal events, malformed widget rejection, and no fallback text when context/session/network fails.

```ts
it('does not create a local session when the backend session command fails', async () => {
  const result = await createChatSession({ ...input, transport: failingTransport });
  expect(result.status).toBe('error');
  expect(navigateToSession).not.toHaveBeenCalled();
});

it('resumes with the continuation token in the header and last event id', async () => {
  await collect(streamChat({ ...input, continuationToken: 'rotated', lastEventId: '17' }));
  expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/stream'), expect.objectContaining({
    headers: expect.objectContaining({ 'X-Continuation-Token': 'rotated', 'Last-Event-ID': '17' }),
  }));
});
```

- [ ] **Step 2: Run the focused chat tests and verify failure.**

Run: `npm test -- --runInBand src/modules/chat`

Expected: FAIL on local session creation, fallback guidance, incorrect token placement, or non-canonical routes.

- [ ] **Step 3: Implement exact session/message/stream/cancel envelopes.** Generate one idempotency key at intent creation and reuse it for retries. Store only the latest rotated continuation token in scoped session state. Treat the session’s child scope as immutable.

- [ ] **Step 4: Remove the medical fallback.** On context, authorization, network, or provider errors, return the safe error/abstention state from the contract. Red-flag interruption remains a backend-authorized emergency recommendation and does not invoke phone, map, alarm, notification, or clinician handoff actions.

- [ ] **Step 5: Validate Generative UI at the registry boundary.** Reject unknown versions and reject any `emergency_recommendation` payload containing `actions`, `url`, `phone`, `location`, or `notification`. Do not execute arbitrary JSX, HTML, or JavaScript.

- [ ] **Step 6: Run chat tests, typecheck, and commit.**

Run: `npm test -- --runInBand src/modules/chat`

Expected: PASS.

```bash
git add src/modules/chat "src/app/(app)/chat/new.tsx"
git diff --cached --check
git commit -m "fix(chat): align client with Agent Trujillo v1 contract"
```

## Task 7: Repair route inventory and thin-route navigation

**Files:**
- Modify: `src/app/(app)/development/index.tsx`
- Modify: `src/app/(app)/nutrition/index.tsx`
- Modify: `src/app/(app)/children/select.tsx`
- Modify: `src/app/(app)/immunization/index.tsx`
- Create only when the corresponding approved screen contract exists: `src/app/(app)/nutrition/choking-prevention.tsx`, `src/app/(app)/children/index.tsx`, `src/app/(app)/immunization/dose/[doseId].tsx`
- Test: `tests/architecture/routes-only.test.ts` and focused route tests

**Interfaces:**
- Route destinations must resolve to a file-backed native Expo Router route.
- A route may pass presentation references to a module, but it cannot use them as authorization or fetch scope.
- A missing domain contract routes to the domain unavailable screen, not to a nonexistent path.

- [ ] **Step 1: Add failing route inventory tests.** Assert that development does not navigate to a nonexistent detail path, nutrition does not navigate to `/nutrition/safety`, and every conceptual route in the approved user-facing inventory either exists or has an explicit unavailable screen.

- [ ] **Step 2: Run route tests and verify failure.**

Run: `npm test -- --runInBand tests/architecture/routes-only.test.ts`

Expected: FAIL on the current development and nutrition path mismatches.

- [ ] **Step 3: Correct destinations and keep route files thin.** Route files render module components and perform navigation only. They do not create mock child contexts, hardcode age/country, or perform network calls.

- [ ] **Step 4: Run route/native-only checks and commit.**

Run: `npm test -- --runInBand tests/architecture/routes-only.test.ts; node scripts/verify-routes-only.mjs; node scripts/verify-native-only.mjs`

Expected: PASS with zero missing destinations and zero web surfaces.

```bash
git add "src/app/(app)" tests/architecture/routes-only.test.ts
git diff --cached --check
git commit -m "fix(navigation): reconcile native route inventory"
```

## Task 8: Replace synthetic quality evidence with adversarial assertions

**Files:**
- Modify: `src/modules/quality/sibling-isolation-e2e.ts`
- Modify: `src/modules/quality/clinical-journeys-e2e.ts`
- Modify: `src/modules/quality/auth-e2e.ts`
- Modify: `src/modules/quality/chat-e2e.ts`
- Modify: `src/modules/quality/lifecycle-resilience.ts`
- Modify: corresponding `*.test.ts` files
- Modify: `src/modules/quality/log-redaction.ts` and `crash-reporting.ts`
- Test: `tests/architecture/native-only.test.ts`, `tests/architecture/routes-only.test.ts`, and all quality tests

**Interfaces:**
- `runSiblingIsolationScenario(fixtures): Promise<{ isIsolated: boolean; crossChildLeakCount: number; evidence: string[] }>` must exercise two distinct scopes and fail if a response/cache/draft/stream crosses them.
- `runClinicalJourneyScenario(fixtures): Promise<JourneyEvidence>` must derive each boolean from an observable assertion; no function may return unconditional `true`.
- Redaction functions accept structured events and return safe metadata without clinical values, names, IDs, tokens, or document paths.

- [ ] **Step 1: Write failing adversarial tests.** Seed child A data, switch to child B while requests are pending, complete the old requests, and assert no child A data is rendered. Add a test that injects a clinical ID into a log event and proves it is removed.

- [ ] **Step 2: Run quality tests and verify failure.**

Run: `npm test -- --runInBand src/modules/quality`

Expected: FAIL because current journey/isolation helpers return success without exercising the scenario and raw logs bypass redaction.

- [ ] **Step 3: Implement observable scenarios.** Use the actual cancellation registry, scoped query keys, active-child transaction, chat session state, draft store, and cleanup transaction. Assert both positive isolation and negative stale-response cases.

- [ ] **Step 4: Run full static and focused verification.**

Run: `npm test -- --runInBand src/modules/quality tests/architecture`

Expected: PASS.

Run: `node scripts/verify-native-only.mjs; node scripts/verify-routes-only.mjs; node scripts/verify-roadmap-scope.mjs`

Expected: native-only and route-only pass; roadmap-scope remains nonzero until the pre-existing tracked `.env` issue is explicitly resolved by the user/root decision.

- [ ] **Step 5: Commit the quality evidence.**

```bash
git add src/modules/quality tests/architecture
git diff --cached --check
git commit -m "test(quality): prove isolation and redaction behavior"
```

## Task 9: Reopen only contract-backed domain implementation plans

**Files:**
- Modify only the module roadmap leaf frontmatter and evidence after contract verification: `roadmap/05-onboarding-care-spaces-and-children/*.md`, `roadmap/06-active-child-and-dashboard/*.md`, `roadmap/07-private-documents-media-and-permissions/*.md`, `roadmap/08-anthropometry-and-growth/*.md`, `roadmap/09-immunization/*.md`, `roadmap/10-medication-and-adherence/*.md`, `roadmap/11-development-journal/*.md`, `roadmap/12-nutrition-guidance/*.md`
- Modify: `docs/architecture/mobile-module-contract-status.md`, `ROADMAP.md`

**Interfaces:**
- A domain becomes `ready` only when an exact versioned backend contract, success fixture, relevant error fixtures, authorization scope, idempotency behavior, and mobile consumer test exist.
- Each domain plan must name its backend `AT-*` dependency; no backend dependency is represented as a local `CR-*` dependency.
- A domain gate records confirmed operations separately from unavailable operations.

- [ ] **Step 1: For each module, compare the backend contract artifact with the mobile leaf.** Confirm route, request body, response schema, errors, persistence point, conflict behavior, and child scope. If any item is absent, keep the module `blocked` and do not modify its implementation to guess.

- [ ] **Step 2: Create one subsequent implementation plan per newly contract-backed subsystem.** Each plan must cover one module gate and use the same matrix from the spec. Growth, immunization, medication, development, documents, onboarding/children, dashboard, and nutrition are separate plans because their authorities and risks differ.

- [ ] **Step 3: Update roadmap status only from fresh evidence.** Record commit, test count, platform/device scenario, accessibility result, isolation result, and residual risks. Do not copy historical gate claims into new evidence.

- [ ] **Step 4: Commit only the reconciled roadmap evidence.**

```bash
git add ROADMAP.md docs/architecture/mobile-module-contract-status.md roadmap
git diff --cached --check
git commit -m "docs(roadmap): gate modules by verified contracts"
```

## Task 10: Run the final verification hierarchy and close the current gate

**Files:**
- No implementation files; evidence updates only in `ROADMAP.md` and `docs/architecture/mobile-module-contract-status.md`

- [ ] **Step 1: Install or restore repository dependencies only through the project’s approved lockfile workflow.** Do not commit `node_modules` or alter `.env` values. If dependency installation is unavailable, record the blocker instead of substituting web or partial evidence.

- [ ] **Step 2: Run the narrow-to-broad checks.**

```bash
npm test -- --runInBand
npm run typecheck
npm run lint
npx expo install --check
npx expo-doctor
node scripts/verify-native-only.mjs
node scripts/verify-routes-only.mjs
node scripts/verify-roadmap-scope.mjs
```

Expected: each command is recorded with exit code. A failed command keeps the affected gate open.

- [ ] **Step 3: Run iOS and Android development-build scenarios.** Verify cold launch, auth restoration, onboarding unavailable state, child switch during a request, logout cleanup, chat session creation, message retry, stream resume, red-flag rendering, accessibility labels/targets, and absence of stale child data. Expo Go or web export does not count.

- [ ] **Step 4: Review the staged diff.** Confirm no secrets, generated native artifacts, clinical data in logs/filenames, direct generic Supabase clinical calls, `/api/v1` paths, fabricated IDs/URLs/results, or unrelated user changes are staged.

- [ ] **Step 5: Update evidence and close only proven gates.** Use `confirmed`, `pending`, `unavailable`, and `blocked` explicitly. Do not call a module complete while its contract, platform evidence, or isolation proof is missing.

## Execution order and checkpoints

Execute Tasks 1 through 4 sequentially because they change shared contracts, route protection, provider state, cache semantics, and cancellation. Execute Task 5 only after Task 4 passes because every unsupported result must carry the authenticated scope and cleanup behavior. Execute Task 6 after Task 2 and Task 4. Execute Task 7 after route and domain tests expose their actual destinations. Execute Task 8 after Tasks 3–6 so its scenarios exercise real boundaries. Execute Tasks 9–10 only after the external contract matrix and fresh verification are available.

Each task ends with a focused commit and a root review. A worker may report evidence and a recommended status, but only the root agent updates authoritative roadmap status. No parallel work is allowed while Tasks 1–4 touch shared platform, provider, route, or state interfaces.

## Plan self-review

- Spec coverage: the plan covers contract authority, safe failures, idempotency, child isolation, cancellation, runtime validation, route correctness, module availability, chat semantics, quality evidence, and final native verification.
- Placeholder scan: no unresolved placeholder marker, comparison shortcut, or unspecified implementation step is used.
- Type consistency: `ModuleAvailability`, `AgentOperation`, `DomainResult`, `AcquireChildContextResult`, `switchActiveChild`, and chat operation signatures are defined before later tasks consume them.
- Scope check: the plan’s first executable result is the shared safety gate; backend CRUD enablement remains separately contract-gated and is not invented inside this repository.
- Safety check: existing `.env` changes remain outside every task’s allowed files, and no task mutates remote state.
