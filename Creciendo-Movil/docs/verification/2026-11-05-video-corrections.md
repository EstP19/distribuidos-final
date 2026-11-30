# Local video corrections — 2026-11-05

Status: source implementation and automated verification pass. New native build/device acceptance remains pending. Production publication stays stopped at the user's request.

## Observed behavior and user decisions

Visual review of the supplied 214.88-second recording used a broad contact sheet and a one-frame-per-second inspection of the growth segment. Recording, extracted images and media tools stay local, outside application source; no recording or account data was uploaded.

- At approximately 02:24, vaccine support-photo opens an unavailable notice; at 02:40 PDF export does the same. The user explicitly chooses to remove both controls. Remove the equivalent inactive download/share icon and speculative version promise as well; keep vaccine declaration saving and the separate child avatar feature.
- Keep **five coherent phases**, as expressly selected by the user. Country belongs before privacy in phase 1; care-space/relationship/identity belong to phase 2; birth/sex to phase 3; prematurity/optional gestational age/allergies to phase 4; review to phase 5. Existing navigation and submission remain unchanged. Previously missing step labels and default progress resets are corrected. Explicit add-sibling overrides retain that flow's own five phases.
- At 02:43–02:46, Crecer reports zero anthropometry records despite birth values already present elsewhere. At 03:07, a manual measurement successfully renders a point and evaluation. Source review confirms registration stores birth values in `children`, whereas the history endpoint reads `anthropometric_measurements`. This is a missing display integration, not evidence that the demonstrated manual save failed.
- At 03:19 Profile briefly shows an empty placeholder; at 03:20 the child/account appears. The recording does not show a persistent profile read failure. No profile route changes are included in this correction.

## Data and authorization boundaries

The existing authorized child directory now retains canonical birth length/head fields instead of dropping them. Home's initial-birth fallback selects those same columns and uses the existing tested birth mapper.

Crecer receives birth metadata only after a successfully loaded history matches the current guardian/care-space/child key. Loading, denied access or a newly viewed unverified child hides that metadata. Existing scope invalidation and cache duration are unchanged; navigation regressions confirm three warm visits add no network requests.

Birth values are read-only profile metadata, explicitly labelled **Medida al nacer · Datos del perfil** and available in the accessible table. They are not added to the measurement store, persisted, assigned clinical resource IDs or assessed. Birth is the chart origin by definition; only display coordinates and unit conversion are performed. A date-only coordinate is never submitted as a measurement instant. Subsequent ages and evaluations continue to come from the backend.

A confirmed history measurement on the same backend local birth date/metric takes precedence. `localDate` is retained from the existing server response rather than inferred from its UTC timestamp. Missing/invalid values produce no zero-valued points, and a coincident date/value cannot attach an assessment to profile metadata. No reference curves or clinical outputs are invented. A pending or failed read is no longer labelled as an empty chart.

No Supabase migration, RLS/grant change, backend deployment, account write/deletion, package/native configuration change or store action occurred.

## Verification

- Before implementation: unsupported vaccine controls fail two assertions; onboarding progress fails six of sixteen cases; the new birth-history reproduction fails two of four cases.
- Focused onboarding/immunization: **31 suites / 168 tests pass**.
- Growth/provider/navigation/chart regressions: pass, including denied read/retry, unverified child switch, same-child cache reentry, date-boundary deduplication and assessment separation.
- Final complete Jest run after the Home consistency change: **297 suites / 1,034 tests pass**, exit 0.
- TypeScript: `tsc --noEmit`, exit 0.
- Official Expo lint without cache: **0 errors / 91 existing warnings**, exit 0. A direct repository-wide ESLint attempt also scanned pre-existing generated `dist`, `.expo` and `.agents` files; those results are not the application-source lint gate. Generated files were preserved.
- Native-only, thin-route and roadmap-scope verification pass; diff whitespace verification passes.

Sanitized receipts are under `.expo/registration-release/video-corrections-20261105-*`, with focused reproduction receipts and the next-candidate source snapshot alongside them. Earlier signed Android/iOS build 16 artifacts remain unchanged. These source changes require a new private candidate (next remote build number 17) and physical acceptance before any public release.
