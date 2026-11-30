# Module 03 — Configuration, Transport, and Device Storage

Validated public config, Supabase foundation, typed HTTP/NDJSON, cancellation, cache isolation, secure storage, and test transports fail safely.

## Entry gate

- CR-01-10 is completed with commit evidence.
- Required earlier module interfaces and native-development build harness pass.
- No live remote service is required until the owning verification leaf.

## Exit gate

Validated public config, Supabase foundation, typed HTTP/NDJSON, cancellation, cache isolation, secure storage, and test transports fail safely. Every indexed leaf is completed with fresh unit, integration, isolation, accessibility, privacy, and both-platform evidence.

## Dependency graph

The initial execution graph is intentionally sequential: each leaf depends on the immediately preceding leaf and blocks the next. This conservative baseline prevents route, barrel, provider, fixture, copy, dependency, and native-configuration collisions. The root may add parallel groups only through an amendment that proves disjoint paths and public interfaces.

## Approved future parallel groups

None in the initial executable graph. Fresh Luna workers execute one atomic leaf at a time until a root-approved amendment proves safe concurrency.

## Work-unit index

| ID | Outcome | Kind | Execution | Depends on |
|---|---|---|---|---|
| [CR-03-01](01-public-config.md) | Validate public runtime configuration | task | sequential | CR-01-10 |
| [CR-03-02](02-supabase-client.md) | Create the native Supabase client foundation | transport-contract | sequential | CR-03-01 |
| [CR-03-03](03-api-errors.md) | Define versioned API error schemas | transport-contract | sequential | CR-03-02 |
| [CR-03-04](04-http-client.md) | Implement the authenticated HTTP client | transport-contract | sequential | CR-03-03 |
| [CR-03-05](05-command-envelope.md) | Implement idempotent command envelopes | transport-contract | sequential | CR-03-04 |
| [CR-03-06](06-ndjson-parser.md) | Implement the incremental NDJSON parser | transport-contract | sequential | CR-03-05 |
| [CR-03-07](07-resumable-stream.md) | Implement resumable stream transport | transport-contract | sequential | CR-03-06 |
| [CR-03-08](08-query-keys.md) | Define guardian-care-space-child query keys | task | sequential | CR-03-07 |
| [CR-03-09](09-query-client.md) | Configure TanStack Query policy | task | sequential | CR-03-08 |
| [CR-03-10](10-cancellation-registry.md) | Implement scope cancellation registry | task | sequential | CR-03-09 |
| [CR-03-11](11-realtime-invalidations.md) | Implement private Realtime invalidations | transport-contract | sequential | CR-03-10 |
| [CR-03-12](12-secure-key-value.md) | Implement the secure key-value boundary | local-storage-change | sequential | CR-03-11 |
| [CR-03-13](13-local-drafts.md) | Implement versioned local draft storage | local-storage-change | sequential | CR-03-12 |
| [CR-03-14](14-network-state.md) | Implement connectivity and retry state | task | sequential | CR-03-13 |
| [CR-03-15](15-mock-transport.md) | Create deterministic transport fixtures | task | sequential | CR-03-14 |
| [CR-03-16](16-platform-provider-order.md) | Establish root platform provider order | task | sequential | CR-03-15 |
| [CR-03-17](17-transport-integration-tests.md) | Prove transport cancellation and isolation | task | sequential | CR-03-16 |
| [CR-03-18](18-platform-gate.md) | Close the platform infrastructure gate | release-gate | sequential | CR-03-17 |

## Module verification

Run focused tests, all src/modules/platform and src/screens/platform tests, npm run verify, privacy/secret scans, external fixture compatibility, and declared iOS/Android development-build scenarios.

## Handoff

Completion unblocks CR-04-01, CR-05-01, CR-06-01, CR-13-01. Stable interfaces remain behind src/modules/platform; later screens cannot bypass them.
