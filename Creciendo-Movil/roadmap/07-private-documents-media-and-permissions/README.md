# Module 07 — Private Documents, Media, and Permissions

Private media capture, preview, transfer, OCR drafts, viewing, sharing, and cleanup preserve consent, permissions, and child scope.

## Entry gate

- CR-06-18 is completed with commit evidence.
- Required earlier module interfaces and native-development build harness pass.
- External prerequisite: Agent Trujillo POST /v1/documents/upload-ticket and private signed-download contracts.

## Exit gate

Private media capture, preview, transfer, OCR drafts, viewing, sharing, and cleanup preserve consent, permissions, and child scope. Every indexed leaf is completed with fresh unit, integration, isolation, accessibility, privacy, and both-platform evidence.

## Dependency graph

The initial execution graph is intentionally sequential: each leaf depends on the immediately preceding leaf and blocks the next. This conservative baseline prevents route, barrel, provider, fixture, copy, dependency, and native-configuration collisions. The root may add parallel groups only through an amendment that proves disjoint paths and public interfaces.

## Approved future parallel groups

None in the initial executable graph. Fresh Luna workers execute one atomic leaf at a time until a root-approved amendment proves safe concurrency.

## Work-unit index

| ID | Outcome | Kind | Execution | Depends on |
|---|---|---|---|---|
| [CR-07-01](01-document-contracts.md) | Define private document and attachment contracts | transport-contract | sequential | CR-06-18 |
| [CR-07-02](02-permission-service.md) | Implement media and document permission service | native-capability | sequential | CR-07-01 |
| [CR-07-03](03-temporary-file-registry.md) | Implement private temporary-file registry | local-storage-change | sequential | CR-07-02 |
| [CR-07-04](04-file-validation.md) | Implement file validation and image normalization | task | sequential | CR-07-03 |
| [CR-07-05](05-upload-ticket-client.md) | Implement upload-ticket transport | transport-contract | sequential | CR-07-04 |
| [CR-07-06](06-signed-download-client.md) | Implement signed private downloads | transport-contract | sequential | CR-07-05 |
| [CR-07-07](07-camera-screen.md) | Build the private camera screen | screen | sequential | CR-07-06 |
| [CR-07-08](08-media-picker-screen.md) | Build the media picker sheet | screen | sequential | CR-07-07 |
| [CR-07-09](09-document-picker-screen.md) | Build the file picker screen | screen | sequential | CR-07-08 |
| [CR-07-10](10-attachment-preview-screen.md) | Build the attachment preview and consent screen | screen | sequential | CR-07-09 |
| [CR-07-11](11-upload-progress-screen.md) | Build the private upload progress screen | screen | sequential | CR-07-10 |
| [CR-07-12](12-document-viewer-screen.md) | Build the private document viewer | screen | sequential | CR-07-11 |
| [CR-07-13](13-ocr-draft-review-screen.md) | Build the OCR draft review screen | screen | sequential | CR-07-12 |
| [CR-07-14](14-attachment-gallery-screen.md) | Build the child attachment gallery | screen | sequential | CR-07-13 |
| [CR-07-15](15-native-sharing.md) | Implement private export and native sharing | native-capability | sequential | CR-07-14 |
| [CR-07-16](16-transfer-recovery.md) | Implement upload/download recovery and deduplication | flow | sequential | CR-07-15 |
| [CR-07-17](17-document-cleanup.md) | Implement document cleanup on scope loss | flow | sequential | CR-07-16 |
| [CR-07-18](18-documents-gate.md) | Close the private documents and media gate | release-gate | sequential | CR-07-17 |

## Module verification

Run focused tests, all src/modules/documents and src/screens/documents tests, npm run verify, privacy/secret scans, external fixture compatibility, and declared iOS/Android development-build scenarios.

## Handoff

Completion unblocks CR-09-01, CR-11-01, CR-13-01. Stable interfaces remain behind src/modules/documents; later screens cannot bypass them.
