# Module 14 — Mobile Security, Resilience, and Quality

## Entry gate

- CR-13-36 is completed with commit evidence.
- External prerequisite: Stable Agent Trujillo non-commerce contracts, security/eval evidence, and supported mobile contract versions.
- Prior native, isolation, privacy, clinical, and accessibility foundations pass.

## Exit gate

The complete non-commerce application passes privacy, accessibility, isolation, resilience, performance, observability, compatibility, and mobile E2E gates. Missing provider, platform, clinical, security, or commerce evidence blocks completion.

## Dependency graph

The initial execution graph is intentionally sequential: each leaf depends on the immediately preceding leaf and blocks the next. This conservative baseline prevents route, barrel, provider, fixture, copy, dependency, and native-configuration collisions. The root may add parallel groups only through an amendment that proves disjoint paths and public interfaces.

## Approved future parallel groups

None in the initial executable graph. Fresh Luna workers execute one atomic leaf at a time until a root-approved amendment proves safe concurrency.

## Work-unit index

| ID | Outcome | Kind | Execution | Depends on |
|---|---|---|---|---|
| [CR-14-01](01-mobile-threat-model.md) | Create the mobile privacy and security threat model | task | sequential | CR-13-36 |
| [CR-14-02](02-log-redaction.md) | Enforce privacy-safe logging and diagnostics | task | sequential | CR-14-01 |
| [CR-14-03](03-analytics-taxonomy.md) | Define privacy-safe product analytics | task | sequential | CR-14-02 |
| [CR-14-04](04-crash-reporting.md) | Implement privacy-safe crash reporting boundary | task | sequential | CR-14-03 |
| [CR-14-05](05-screen-capture-protection.md) | Implement sensitive-screen capture protection | native-capability | sequential | CR-14-04 |
| [CR-14-06](06-app-switcher-privacy.md) | Implement app-switcher privacy overlays | native-capability | sequential | CR-14-05 |
| [CR-14-07](07-secure-file-policy.md) | Audit filenames, metadata, cache, and backups | task | sequential | CR-14-06 |
| [CR-14-08](08-offline-policy.md) | Enforce feature-specific offline policy | task | sequential | CR-14-07 |
| [CR-14-09](09-lifecycle-resilience.md) | Prove background, termination, and restart resilience | flow | sequential | CR-14-08 |
| [CR-14-10](10-accessibility-automation.md) | Implement automated accessibility checks | task | sequential | CR-14-09 |
| [CR-14-11](11-voiceover-gate.md) | Run the iOS VoiceOver journey gate | release-gate | sequential | CR-14-10 |
| [CR-14-12](12-talkback-gate.md) | Run the Android TalkBack journey gate | release-gate | sequential | CR-14-11 |
| [CR-14-13](13-dynamic-type-gate.md) | Run maximum text and layout resilience gate | release-gate | sequential | CR-14-12 |
| [CR-14-14](14-contrast-motion-gate.md) | Run theme, contrast, and reduced-motion gate | release-gate | sequential | CR-14-13 |
| [CR-14-15](15-performance-budgets.md) | Define and enforce mobile performance budgets | task | sequential | CR-14-14 |
| [CR-14-16](16-auth-e2e.md) | Implement native Auth and logout E2E | task | sequential | CR-14-15 |
| [CR-14-17](17-sibling-isolation-e2e.md) | Implement repeated sibling-switch isolation E2E | task | sequential | CR-14-16 |
| [CR-14-18](18-clinical-journeys-e2e.md) | Implement core clinical journey E2E | task | sequential | CR-14-17 |
| [CR-14-19](19-chat-e2e.md) | Implement chat streaming and safety E2E | task | sequential | CR-14-18 |
| [CR-14-20](20-dependency-security-audit.md) | Run dependency, BNA, native, and asset supply-chain audit | task | sequential | CR-14-19 |
| [CR-14-21](21-unsupported-version-screen.md) | Build the unsupported app/contract version screen | screen | sequential | CR-14-20 |
| [CR-14-22](22-quality-gate.md) | Close the non-commerce mobile quality gate | release-gate | sequential | CR-14-21 |

## Module verification

Run all feature, screen, widget, provider, E2E, adversarial, privacy, security, clinical, accessibility, performance, npm verify, dependency/asset, and declared iOS/Android development-build gates. No publication or submission command belongs here.

## Handoff

Completion unblocks CR-15-01.
