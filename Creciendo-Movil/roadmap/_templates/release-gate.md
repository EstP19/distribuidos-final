# Mobile Module Gate Authoring Template

Use [`task.md`](task.md) with `work_unit_type: release-gate` and add:

- exact prerequisite leaf IDs and commits;
- zero-tolerance versus thresholded checks;
- typecheck, lint, dependency compatibility, unit, integration, accessibility, isolation, privacy, performance, and native-build commands;
- iOS and Android device/simulator matrix with OS, app build, and runtime identifiers;
- required design and clinical approval artifacts;
- external Agent Trujillo contract versions and fixtures;
- artifact paths and evidence-retention policy without sensitive data;
- failure and disabled-state behavior;
- rollback to the last completed leaf or feature-disabled state;
- explicit statement that missing evidence blocks the module handoff;
- explicit exclusion of production submission, app-store publication, and administrative release work.

A gate records evidence and blocks progress; it never waives isolation, accessibility, privacy, clinical, or platform invariants.
