# Module 15 — Commerce, Paywalls, and Entitlements

## Entry gate

- CR-14-22 is completed with commit evidence.
- External prerequisite: Agent Trujillo entitlement ledger, Apple IAP and Google Play Billing verification contracts, and Stripe-originated entitlement reflection.
- Prior native, isolation, privacy, clinical, and accessibility foundations pass.

## Exit gate

Provider-neutral backend entitlements govern optional native paywalls while tampering, stale receipts, provider failure, or missing commerce leaves safe access behavior. Missing provider, platform, clinical, security, or commerce evidence blocks completion.

## Dependency graph

The initial execution graph is intentionally sequential: each leaf depends on the immediately preceding leaf and blocks the next. This conservative baseline prevents route, barrel, provider, fixture, copy, dependency, and native-configuration collisions. The root may add parallel groups only through an amendment that proves disjoint paths and public interfaces.

## Approved future parallel groups

None in the initial executable graph. Fresh Luna workers execute one atomic leaf at a time until a root-approved amendment proves safe concurrency.

## Work-unit index

| ID | Outcome | Kind | Execution | Depends on |
|---|---|---|---|---|
| [CR-15-01](01-commerce-disabled-baseline.md) | Establish the disabled-commerce and free-access baseline | task | sequential | CR-14-22 |
| [CR-15-02](02-entitlement-contracts.md) | Define provider-neutral entitlement contracts | transport-contract | sequential | CR-15-01 |
| [CR-15-03](03-entitlement-provider.md) | Implement entitlement provider and cache | flow | sequential | CR-15-02 |
| [CR-15-04](04-capability-gates.md) | Implement typed capability gates | task | sequential | CR-15-03 |
| [CR-15-05](05-premium-catalog-screen.md) | Build the Free and Premium catalog screen | screen | sequential | CR-15-04 |
| [CR-15-06](06-paywall-screen.md) | Build the native paywall screen | screen | sequential | CR-15-05 |
| [CR-15-07](07-paywall-routing.md) | Implement paywall routing and free fallback | flow | sequential | CR-15-06 |
| [CR-15-08](08-store-product-adapter.md) | Define normalized native store product types | task | sequential | CR-15-07 |
| [CR-15-09](09-ios-purchase-adapter.md) | Implement the iOS in-app purchase adapter | native-capability | sequential | CR-15-08 |
| [CR-15-10](10-android-purchase-adapter.md) | Implement the Android Play Billing adapter | native-capability | sequential | CR-15-09 |
| [CR-15-11](11-purchase-state-machine.md) | Implement the purchase state machine | flow | sequential | CR-15-10 |
| [CR-15-12](12-purchase-status-screen.md) | Build pending, cancelled, and failed purchase states | screen | sequential | CR-15-11 |
| [CR-15-13](13-restore-purchases-screen.md) | Build restore purchases screen | screen | sequential | CR-15-12 |
| [CR-15-14](14-backend-verification.md) | Implement receipt and transaction backend verification | transport-contract | sequential | CR-15-13 |
| [CR-15-15](15-entitlement-invalidations.md) | Implement entitlement refresh and Realtime invalidation | transport-contract | sequential | CR-15-14 |
| [CR-15-16](16-stripe-reflected-access.md) | Present Stripe-originated entitlements without mobile checkout | task | sequential | CR-15-15 |
| [CR-15-17](17-commerce-adversarial-tests.md) | Prove client tampering cannot unlock capability | task | sequential | CR-15-16 |
| [CR-15-18](18-commerce-gate.md) | Close the commerce and paywall gate | release-gate | sequential | CR-15-17 |

## Module verification

Run all feature, screen, widget, provider, E2E, adversarial, privacy, security, clinical, accessibility, performance, npm verify, dependency/asset, and declared iOS/Android development-build gates. No publication or submission command belongs here.

## Handoff

Completion closes the development roadmap. Store publication, listing administration, and production submission remain explicitly excluded.
