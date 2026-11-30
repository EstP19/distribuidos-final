# Supabase Auth Mobile Work-Unit Template

Use the complete contract in [`task.md`](task.md) and add these mandatory details to every Supabase Auth leaf:

- exact `@supabase/supabase-js`, Expo SDK, secure-storage, crypto, linking, browser-session, and native-provider versions;
- exact BNA reference pages and the specific source inspected with `bna-ui info` or dry-run;
- explicit adoption decision for BNA code: adopted unchanged, adapted, or rejected, with the reason and owned destination paths;
- publishable URL/key configuration names without real values and proof that no service-role or provider secret enters the app;
- `createClient` settings for native persistence, automatic refresh, PKCE, and native URL detection;
- session storage capable of real Supabase session sizes, including encryption key location, ciphertext location, corruption, missing-key, biometric/keychain change, reinstall, and cleanup behavior;
- AppState-controlled token refresh and listener teardown;
- initial `getSession`, `onAuthStateChange`, loading state, expiry, refresh, sign-out, revocation, and race handling;
- mutually exclusive Expo Router protected groups without treating route guards as authorization;
- cold-start and warm-start deep-link parsing, allowlisted schemes, PKCE code exchange, consumed-link deduplication, malformed links, and password-recovery separation;
- exact sign-in methods in product scope; provider configuration is an external prerequisite, never silently enabled;
- native Apple/Google provider requirements and development-build gates when selected;
- screen inventory for email/password, sign-up, magic link, OTP, forgot password, reset password, provider sign-in, verification, and session-expired states that the module actually approves;
- sign-out transaction that cancels streams/subscriptions and clears active child, queries, drafts, files, reminders, and session material in a declared order;
- distinction between Supabase Auth identity, RLS enforcement, care-space membership, and Agent Trujillo's signed child context;
- tests for returning-user flash, null profile race, duplicate auth events, token expiry in background, malformed/deferred links, foreign child routes, and logout cleanup;
- iOS and Android development-build verification.

Do not run `bna-ui supabase` on the existing repository, link a remote project, push migrations, generate production types, configure provider secrets, deploy edge functions, or modify dashboard redirect allowlists without explicit user authority. Do not copy BNA demo task tables, generic direct clinical queries, public avatar defaults, or administrative delete-account behavior without separate product contracts.
