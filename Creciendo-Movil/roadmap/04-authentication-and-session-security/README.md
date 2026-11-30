# Module 04 — Authentication and Session Security

Supabase Auth login, restore, deep links, native providers, expiry, and logout pass route, storage, and guardian-isolation gates.

## Entry gate

- CR-03-18 is completed with commit evidence.
- Required earlier module interfaces and native-development build harness pass.
- External prerequisite: Supabase Auth project providers and redirect allowlist.

## Exit gate

Supabase Auth login, restore, deep links, native providers, expiry, and logout pass route, storage, and guardian-isolation gates. Every indexed leaf is completed with fresh unit, integration, isolation, accessibility, privacy, and both-platform evidence.

## Dependency graph

The initial execution graph is intentionally sequential: each leaf depends on the immediately preceding leaf and blocks the next. This conservative baseline prevents route, barrel, provider, fixture, copy, dependency, and native-configuration collisions. The root may add parallel groups only through an amendment that proves disjoint paths and public interfaces.

## Approved future parallel groups

None in the initial executable graph. Fresh Luna workers execute one atomic leaf at a time until a root-approved amendment proves safe concurrency.

## Work-unit index

| ID | Outcome | Kind | Execution | Depends on |
|---|---|---|---|---|
| [CR-04-01](01-bna-supabase-auth-audit.md) | Audit the BNA Supabase Auth starter | task | sequential | CR-02-29, CR-03-18 |
| [CR-04-02](02-large-session-storage.md) | Implement encrypted large Supabase session storage | local-storage-change | sequential | CR-04-01 |
| [CR-04-03](03-supabase-auth-client.md) | Configure the Supabase Auth client | transport-contract | sequential | CR-04-02 |
| [CR-04-04](04-session-state-machine.md) | Implement the session provider state machine | flow | sequential | CR-04-03 |
| [CR-04-05](05-auth-deep-links.md) | Implement PKCE and recovery deep-link handling | native-capability | sequential | CR-04-04 |
| [CR-04-06](06-protected-route-groups.md) | Bind mutually exclusive protected route groups | task | sequential | CR-04-05 |
| [CR-04-07](07-auth-screen-frame.md) | Build the shared Auth screen frame | component | sequential | CR-04-06 |
| [CR-04-08](08-sign-in-screen.md) | Build the sign-in screen | screen | sequential | CR-04-07 |
| [CR-04-09](09-sign-up-screen.md) | Build the sign-up screen | screen | sequential | CR-04-08 |
| [CR-04-10](10-magic-link-screen.md) | Build the magic-link screen | screen | sequential | CR-04-09 |
| [CR-04-11](11-verify-otp-screen.md) | Build the email OTP verification screen | screen | sequential | CR-04-10 |
| [CR-04-12](12-forgot-password-screen.md) | Build the forgot-password screen | screen | sequential | CR-04-11 |
| [CR-04-13](13-reset-password-screen.md) | Build the reset-password screen | screen | sequential | CR-04-12 |
| [CR-04-14](14-email-confirmation-screen.md) | Build the email-confirmation result screen | screen | sequential | CR-04-13 |
| [CR-04-15](15-oauth-provider-sheet.md) | Build the OAuth provider choice sheet | screen | sequential | CR-04-14 |
| [CR-04-16](16-native-apple-sign-in.md) | Integrate native Sign in with Apple | native-capability | sequential | CR-04-15 |
| [CR-04-17](17-native-google-sign-in.md) | Integrate native Google sign-in | native-capability | sequential | CR-04-16 |
| [CR-04-18](18-session-expired-screen.md) | Build the session-expired recovery screen | screen | sequential | CR-04-17 |
| [CR-04-19](19-logout-transaction.md) | Implement ordered logout and revocation cleanup | flow | sequential | CR-04-18 |
| [CR-04-20](20-authentication-integration-tests.md) | Prove Auth lifecycle and guardian isolation | task | sequential | CR-04-19 |
| [CR-04-21](21-authentication-gate.md) | Close the authentication and session gate | release-gate | sequential | CR-04-20 |

## Module verification

Run focused tests, all src/modules/session and src/screens/session tests, npm run verify, privacy/secret scans, external fixture compatibility, and declared iOS/Android development-build scenarios.

## Handoff

Completion unblocks CR-05-01, CR-06-01. Stable interfaces remain behind src/modules/session; later screens cannot bypass them.
