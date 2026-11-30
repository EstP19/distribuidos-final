# Growth and chat loading correction — 2026-10-28

The user reported that tapping chat immediately returned to Home and that growth failed to load measurements. The supplied iOS screenshot showed a load-error message alongside a zero-record empty state and a reference-unavailable state. It does not prove that the child's stored history is empty.

## Chat navigation

Router 58's installed `TabsClient` converts `href: null` to `hidden: true`. Its `useVisibleTabsWithRedirect` then redirects a focused hidden route to the initial visible tab. The existing chat configuration therefore caused exactly the reported return to Home.

Secondary tab destinations now retain their route registration and hide only their bar buttons with `tabBarButton`/`tabBarItemStyle`. Chat stays off the bottom bar and remains reachable from Home. Medication/settings destinations use the same correction.

The regression uses the real Expo Router and application tab layout. Before the fix, tapping chat produced pathname `/` instead of `/chat`, while growth navigation passed. After the fix, both navigation tests pass.

## Growth loading

The runtime store previously renewed child context using the custom authentication client's current session without first restoring/refreshing that session. A retained expired JWT can therefore fail even when the separate Supabase JS client has refreshed its own session.

Growth now restores/refreshes the guardian session before child-context acquisition. It verifies the guardian and child/care-space again after asynchronous work, and does not query data after a guardian change. Authentication failures retain their actual safe error code instead of becoming generic network failures.

The route now preserves a failed summary state when the scoped summary has not loaded. The UI distinguishes failed/loading history from confirmed empty history and includes a retry button with a 44-point minimum touch height. Backend-authored measurements and summary values remain unchanged; no local clinical calculations were added.

The configured public backend was checked without credentials: the anthropometry endpoint responded with HTTP 401 `AUTHENTICATION_REQUIRED`, confirming reachability and an authentication boundary. No authenticated guardian or child data was queried. This check does not establish the particular cause of the user's failed request; session recovery is a reproduced failure path corrected here.

## Verification

- Before the store change, the expired-session regression failed because no session restoration occurred.
- After correction, real-route integration tests load a backend measurement after session renewal and recover from a simulated network failure through the rendered retry button.
- Navigation + growth route integration + complete growth-store suite: **3 suites, 15 tests passed**.
- Growth client, growth contracts, and signed child-context client: **3 suites, 25 tests passed**.
- Growth retry UI and measurement submission scenario: **2 tests passed**, with 2 unrelated legacy clinical/copy cases excluded by the explicit test-name filter. Assertions in those legacy cases remain unchanged.
- `npm run typecheck`: passed.
- ESLint on the changed runtime/store/navigation-test files: **0 errors, 4 warnings**.
- Native-only, thin-route, and scope guards: passed.
- The two existing growth-store snapshot assertions now explicitly include the scope key, strengthening the guardian/care-space/child boundary check.

All scenarios use fictional fixtures and a fake transport except the unauthenticated endpoint availability check. No SDK 58 iPhone or Android development-build acceptance is claimed. No remote mutation, environment change, dependency change, or commit was performed. The user must reload the running app to exercise these source changes on the iPhone.

## Device follow-up and persistence investigation

The user confirmed that chat now opens. Growth still could not create a measurement. The native save alert now makes rejected submissions visible and retains the entered values. A real-route fake-transport regression covers submitting a decimal entered with a comma and reloading history after create; it passes. The save-error UI regression also passes and verifies that input remains available for retry.

Read-only inspection of local ngrok capture metadata established that authenticated child context and growth reads return HTTP 200 with empty history/points. The actual device create request returns HTTP 503 `PERSISTENCE_UNAVAILABLE`. No captured bearer credentials were reused and no clinical request was replayed. This isolates the remaining failure to backend persistence; successful mock tests do not establish successful device persistence.

The backend now retains only bounded SQLSTATE/PostgREST diagnostic codes and emits them in an authenticated create-error response header. Raw database messages and measurement values are excluded. The diagnostic tests and backend typecheck pass. The next device retry is needed to capture the actual database failure code; no database correction or remote schema operation has been performed.
