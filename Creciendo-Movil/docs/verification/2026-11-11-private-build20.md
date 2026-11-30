# Private iOS build 20 — November 11, 2026

App Review build 19 raised two separate issues: 5.1.1(ii), generic camera and Photos purpose strings, and 5.1.1(ix), the selling entity shown for this app. Build 20 addresses the native permission strings and replaces 52 in-app alert call sites with Creciendo dialogs. The seller issue remains with the Account Holder. No public review submission is part of this release.

- The final Expo introspection returned both expected Spanish purpose strings with concrete photo examples and no photo-library write purpose.
- The shared dialog follows Creciendo light and dark palettes. It distinguishes destructive actions, keeps the form underneath, supports screen reader focus and large content, and preserves action and cancellation behavior. Operating-system permission prompts and existing inline notices are unchanged.
- Jest: 307 suites, 1,099 tests passed. TypeScript and Expo lint passed (0 errors). Native-only, routes, scope, and whitespace checks passed. Expo install --check and Expo Doctor still report newer versions available for the locked SDK 58 dependencies (Doctor 19/20 checks); the package manifest and lockfile match the build 19 baseline.
- The iOS source receipt pins 438 runtime files and four configuration files. Compared with the build 19 snapshot, changes are limited to the declared dialog integrations and app.json.
- QA in a physical iPhone/iPad remains necessary: trigger both permissions on a device that hasn't granted them yet; verify the dialogs in light/dark mode; cancel a destructive confirmation; use a disposable synthetic account for any deletion test.

EAS iOS production: 7966b506-2d6a-42e3-a413-5759b6071b56, 1.0.0 (20), finished 17:42:59 UTC. Archive identity, app signature metadata and embedded provision are present; the production endpoint, 19 regression markers, both exact Spanish purpose strings, and the new dialog bundle marker passed archive verification. SHA-256: 0b3ad3c6907a9b1ca9c50cebc044f285ca1391dcf4cf365ab9203d639b3dfbc3.

Apple confirmed all seven parts match and accepted upload dbb4c711-98a3-4057-ba45-6590de90f0cb for processing. Group delivery is confirmed separately.

Later authorization: the user confirmed 77 Studio LLC is the legal operator, requested the privacy fix to be pushed and deployed, and requested App Review resubmission. The privacy repo PR #2 merged and www.creciendo.com.co/legal/privacidad now shows 77 Studio LLC by name (HTTP 200). The user will capture the two native permission prompts on build 20 and send them before resubmission.

Private delivery verified: Apple build dbb4c711-98a3-4057-ba45-6590de90f0cb is VALID and IN_BETA_TESTING in the existing internal group Creciendo QA. Spanish beta instructions were saved and re-read, and existing group builds were preserved. No Android release was started.

App Review preparation verified: selected build 20 on the rejected iOS 1.0 version, saved the two guideline responses, preserved the completed video and review credentials, and verified the production privacy policy. The existing submission remains unsubmitted while the user captures the two native permission prompts. The previously configured release type remains AFTER_APPROVAL.
