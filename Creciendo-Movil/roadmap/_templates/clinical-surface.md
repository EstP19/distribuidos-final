# Clinical Presentation Authoring Template

Use [`task.md`](task.md) with `work_unit_type: clinical-surface`, clinical risk at least `medium`, and add:

- exact backend result union and version that the surface accepts;
- distinction among guardian observation, confirmed source fact, deterministic evaluation, educational inference, professional recommendation, abstention, and emergency recommendation;
- approved copy artifact, country, language, version, effective date, approver, and checksum when required;
- visible source, standard, algorithm/package version, measurement date, unit, and data-freshness rules;
- prohibited diagnostic, prescriptive, certainty, and reassurance language;
- fail-closed presentation for unknown versions, missing source, stale inputs, conflicting data, unavailable rule, and malformed result;
- emergency rendering that contains only approved emergency-department instruction and no action, notification, contact, map, booking, or treatment;
- accessibility semantics that communicate status with text and icon as well as color;
- fixtures and negative cases approved with the matching Agent Trujillo contract;
- design and clinical approval gates kept separate.

The mobile surface never recalculates or reclassifies a backend clinical result.
