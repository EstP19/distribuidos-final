# Module 02 — Design System and Native Navigation

This module turns reviewed BNA open code, Expo UI, Expo Router, and licensed assets into the Creciendo-owned native design system. It does not copy an entire starter or accept web behavior as evidence.

## Entry gate

- CR-01-10 is completed.
- Native-only, test, route, and development-client gates pass.
- BNA documentation and registry metadata are readable.
- Asset-license evidence can be retained in the approved private location.

## Exit gate

Creciendo-owned primitives, licensed assets, and native navigation pass accessibility and development-build checks on iOS and Android.

Every adopted component has source/dependency provenance, public API tests, accessibility evidence, and native catalog verification. No unknown-license asset, hard-coded clinical state, web abstraction, or unreviewed package remains.

## Dependency graph

The initial execution graph is intentionally sequential: each leaf depends on the immediately preceding leaf and blocks the next. This conservative baseline prevents route, barrel, provider, fixture, copy, dependency, and native-configuration collisions. The root may add parallel groups only through an amendment that proves disjoint paths and public interfaces.

## Approved future parallel groups

None in the initial executable graph. Fresh Luna workers execute one atomic leaf at a time until a root-approved amendment proves safe concurrency.

## Work-unit index

| ID | Outcome | Kind | Execution | Depends on |
|---|---|---|---|---|
| [CR-02-01](01-bna-registry-audit.md) | Audit BNA UI registry and Expo 57 compatibility | task | sequential | CR-01-10 |
| [CR-02-02](02-asset-provenance-registry.md) | Create the licensed asset provenance registry | asset | sequential | CR-02-01 |
| [CR-02-03](03-semantic-theme.md) | Implement semantic color and spacing tokens | task | sequential | CR-02-02 |
| [CR-02-04](04-typography-and-fonts.md) | Establish native typography and font assets | asset | sequential | CR-02-03 |
| [CR-02-05](05-view.md) | Adopt the Creciendo View primitive | task | sequential | CR-02-04 |
| [CR-02-06](06-text.md) | Adopt the Creciendo Text primitive | task | sequential | CR-02-05 |
| [CR-02-07](07-icon.md) | Adopt the Creciendo Icon primitive | task | sequential | CR-02-06 |
| [CR-02-08](08-button.md) | Adopt the Creciendo Button primitive | task | sequential | CR-02-07 |
| [CR-02-09](09-input.md) | Adopt the Creciendo Input primitive | task | sequential | CR-02-08 |
| [CR-02-10](10-input-otp.md) | Adopt the Creciendo InputOTP primitive | task | sequential | CR-02-09 |
| [CR-02-11](11-checkbox.md) | Adopt the Creciendo Checkbox primitive | task | sequential | CR-02-10 |
| [CR-02-12](12-radio.md) | Adopt the Creciendo RadioGroup primitive | task | sequential | CR-02-11 |
| [CR-02-13](13-switch.md) | Adopt the Creciendo Switch primitive | task | sequential | CR-02-12 |
| [CR-02-14](14-card.md) | Adopt the Creciendo Card primitive | task | sequential | CR-02-13 |
| [CR-02-15](15-separator.md) | Adopt the Creciendo Separator primitive | task | sequential | CR-02-14 |
| [CR-02-16](16-spinner.md) | Adopt the Creciendo Spinner primitive | task | sequential | CR-02-15 |
| [CR-02-17](17-skeleton.md) | Adopt the Creciendo Skeleton primitive | task | sequential | CR-02-16 |
| [CR-02-18](18-progress.md) | Adopt the Creciendo Progress primitive | task | sequential | CR-02-17 |
| [CR-02-19](19-alert.md) | Adopt the Creciendo Alert primitive | task | sequential | CR-02-18 |
| [CR-02-20](20-toast.md) | Adopt the Creciendo Toast primitive | task | sequential | CR-02-19 |
| [CR-02-21](21-action-sheet.md) | Adopt the Creciendo ActionSheet primitive | task | sequential | CR-02-20 |
| [CR-02-22](22-bottom-sheet.md) | Adopt the Creciendo BottomSheet primitive | task | sequential | CR-02-21 |
| [CR-02-23](23-date-picker.md) | Adopt the Creciendo DatePicker primitive | task | sequential | CR-02-22 |
| [CR-02-24](24-chart-foundation.md) | Establish the accessible chart foundation | task | sequential | CR-02-23 |
| [CR-02-25](25-root-navigation.md) | Implement the root native Stack contract | task | sequential | CR-02-24 |
| [CR-02-26](26-native-tabs.md) | Implement the native tab shell contract | task | sequential | CR-02-25 |
| [CR-02-27](27-sheets-headers-and-toolbars.md) | Implement native sheets, headers, and toolbar conventions | task | sequential | CR-02-26 |
| [CR-02-28](28-mobile-ui-catalog.md) | Build the development-only mobile UI catalog screen | screen | sequential | CR-02-27 |
| [CR-02-29](29-design-system-gate.md) | Close the design system and native navigation gate | release-gate | sequential | CR-02-28 |

## Module verification

Run npm run verify, all src/ui tests, navigation tests, BNA dependency/license audit, asset provenance audit, Expo checks after native changes, and the full catalog matrix in iOS and Android development builds.

## Handoff

Completion unblocks CR-03-01, CR-04-01, CR-05-01. Later screens import src/ui and approved navigation contracts; they do not import BNA registry paths, @expo/ui internals, or unrelated visual packages directly.
