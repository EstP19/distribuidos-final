# Module 09 — Immunization

## Entry gate

- CR-07-18 is completed.
- External prerequisite: Agent Trujillo GET /v1/immunization/status and POST /v1/immunization/administrations plus approved CO/US packages.
- Approved packages, copy, fixtures, child isolation, transport, and mobile UI foundations are available.

## Exit gate

Country-separated PAI/ACIP status, declared administrations, evidence/OCR drafts, and unofficial card exports remain source-traceable and accessible. Every leaf passes clinical-negative, isolation, accessibility, privacy, and iOS/Android development-build verification.

## Dependency graph

The initial execution graph is intentionally sequential: each leaf depends on the immediately preceding leaf and blocks the next. This conservative baseline prevents route, barrel, provider, fixture, copy, dependency, and native-configuration collisions. The root may add parallel groups only through an amendment that proves disjoint paths and public interfaces.

## Approved future parallel groups

None in the initial executable graph. Fresh Luna workers execute one atomic leaf at a time until a root-approved amendment proves safe concurrency.

## Work-unit index

| ID | Outcome | Kind | Execution | Depends on |
|---|---|---|---|---|
| [CR-09-01](01-immunization-contracts.md) | Define immunization package and status contracts | transport-contract | sequential | CR-07-18 |
| [CR-09-02](02-immunization-status-mapping.md) | Implement accessible immunization status mapping | clinical-surface | sequential | CR-09-01 |
| [CR-09-03](03-immunization-overview-screen.md) | Build the immunization overview screen | screen | sequential | CR-09-02 |
| [CR-09-04](04-immunization-timeline-screen.md) | Build the immunization timeline screen | screen | sequential | CR-09-03 |
| [CR-09-05](05-vaccine-detail-screen.md) | Build the vaccine detail screen | screen | sequential | CR-09-04 |
| [CR-09-06](06-administration-flow.md) | Implement declared administration entry flow | flow | sequential | CR-09-05 |
| [CR-09-07](07-vaccine-selection-screen.md) | Build vaccine and dose selection screen | screen | sequential | CR-09-06 |
| [CR-09-08](08-administration-details-screen.md) | Build administration details screen | screen | sequential | CR-09-07 |
| [CR-09-09](09-administration-review-screen.md) | Build administration review screen | screen | sequential | CR-09-08 |
| [CR-09-10](10-administration-submit.md) | Implement idempotent declared administration submission | transport-contract | sequential | CR-09-09 |
| [CR-09-11](11-card-capture-entry.md) | Build vaccination-card capture entry | screen | sequential | CR-09-10 |
| [CR-09-12](12-ocr-vaccine-candidates.md) | Implement vaccination OCR candidate adaptation | clinical-surface | sequential | CR-09-11 |
| [CR-09-13](13-ocr-vaccine-review-screen.md) | Build vaccination OCR review screen | screen | sequential | CR-09-12 |
| [CR-09-14](14-country-package-switch.md) | Implement country-package switching behavior | flow | sequential | CR-09-13 |
| [CR-09-15](15-catch-up-review-screen.md) | Build catch-up and professional-review screen | clinical-surface | sequential | CR-09-14 |
| [CR-09-16](16-immunization-card-request.md) | Implement unofficial immunization card request | transport-contract | sequential | CR-09-15 |
| [CR-09-17](17-immunization-card-screen.md) | Build unofficial card preview and sharing screen | screen | sequential | CR-09-16 |
| [CR-09-18](18-immunization-unavailable.md) | Implement stale or unavailable package abstention | clinical-surface | sequential | CR-09-17 |
| [CR-09-19](19-immunization-gate.md) | Close the immunization gate | release-gate | sequential | CR-09-18 |

## Module verification

Run all feature/screen tests, shared backend fixtures, clinical negative cases, isolation/privacy suites, npm run verify, asset/license checks, and declared iOS/Android development-build scenarios.

## Handoff

Completion unblocks CR-13-26, CR-14-18. Later widgets and quality gates consume these presentations without recalculation.
