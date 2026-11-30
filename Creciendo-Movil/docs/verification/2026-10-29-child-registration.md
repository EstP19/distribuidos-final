# Child registration correction — 2026-10-29

The user requested a review because child registration did not work correctly in the Play Store release. The registration paths were checked against release source `456250c` (recorded build 7) as well as the current checkout. That release contains the same direct-save/second-submit/unconditional-navigation pattern found in the current identity route.

## Confirmed defects

- The direct save helper attempts to insert child access before the child exists, ignores subordinate failures and can report success even if the child insert fails. It also invents care context/default clinical data and records only some fields locally.
- The identity route subsequently submits initial onboarding again and navigates home regardless of either result. It implicitly accepts consent and chooses a relationship/country for the guardian.
- The alternate new-child form has a separate, non-atomic direct writer and ignores failed access/measurement writes.
- The additional-child client sends/expects `add-sibling.v1`; the actual HTTP contract is `add-child.v1`. Its tests used the same incorrect version and missed the mismatch.
- A successful create followed by a failed child-context request leaves the flow unable to retry activation. React `useId` was also being used as a persistent command key.
- Completion updated the platform child store without reliably updating the React active-child context. The selector also activated a child after an explicit backend rejection.
- Read-only inspection of the expected linked Supabase project found the initial `create_onboarding` function available and `create_child_in_care_space` absent. Thus the additional-child flow needs database installation as well as client corrections.

## Local correction

Both registration entries now use the existing ordered, confirmed backend flows. Initial identity redirects missing country/timezone, explicit privacy consent, care-space or relationship prerequisites to the corresponding existing screen. Identity collects names only; the following existing steps collect birth date, reference sex, prematurity, birth weight and allergies before review. It does not offer unsupported optional fields and silently drop them. Initial registration uses only `submitOnboarding`; additional registration uses only the scoped `add-child.v1` command. The unsafe direct-create and client permission-repair helpers were removed.

The additional-child command uses a UUID operation key retained across uncertain retries. If creation succeeds but activation fails, retry acquires context for the saved child and sends no second create. The screen prevents double action, aborts on unmount, rejects late results after a guardian/child change, and safely displays permanent permission failures. Both clients refresh their guardian session and reject responses belonging to a different session/care space. The no-allergies option is not stored as an allergy.

After confirmation, refresh selects the exact server-created child. A missing record cannot be replaced by a sibling. Pending loads are invalidated on auth changes, manual selection and unmount. Another guardian cannot read the previous onboarding name or reuse its consent selections. Denied child selection remains on the selector with an error. Existing denied/orphaned profiles are not granted permissions automatically.

## Verification and limits

The initial contract regression reproduced rejection of a real `add-child.v1` response. The initial screen regression reproduced navigation after a rejected save. Local tests cover prerequisite routing, draft-only identity, command/response compatibility, scoped session refresh, retry keys, activation-only retry, duplicate action, permission failure, logout/unmount isolation and exact active-child refresh.

Final affected verification: **32 suites / 155 tests passed** across onboarding modules/screens, the platform client, the actual active-child provider, registration routes and the growth route. TypeScript passed. ESLint on the changed registration/provider source and new component/navigation tests passed with zero errors and warnings. Native-only, thin-route and roadmap-scope guards passed. Diff whitespace checks passed. The recovery test fixture now pins its August clock; production expiry remains unchanged. Existing HTTP tests use a truly fresh session rather than a token already inside its refresh window.

No credentials or personal child information were saved to this report. Following separate explicit authorization, the backend installation and live registration were completed as described below. The separate growth investigation created exactly one user-authorized fictional measurement, documented in the backend report.

The user subsequently authorized applying the backend migration to Supabase and testing registration with the supplied account. AgentTrujillo installed the exact additional-child migration and forward correction in the verified linked project. The 20 transactional SQL assertions passed before installation, after installation and after the privacy prerequisite was resolved; all synthetic SQL fixtures rolled back. The exact linked RPC type projection was refreshed without replacing unrelated contracts.

Live registration initially returned `CONSENT_REQUIRED`: the linked database had no privacy definition and the test account had no consent record. The user separately approved registering the existing published Colombia privacy policy and accepting it only for the test account. The backend installed the exact policy metadata/hash and one account-level acceptance without altering other accounts or existing profile permissions.

The authenticated HTTP verification through the existing ngrok tunnel then passed: create HTTP 201; identical replay HTTP 200 with the same child; changed replay HTTP 409 `IDEMPOTENCY_CONFLICT`; directory/profile reload HTTP 200 with exactly one additional profile (10 to 11); all required permissions resolved; child context HTTP 200; own measurement history HTTP 200 and empty. Exactly one fictional child was created. See the backend's `docs/verification/2026-10-29-child-registration.md` for migration versions, fingerprints, access checks and rollback details. This verifies the backend command with the real test account, rather than a native device interaction.

A new Android binary and native device acceptance are still required before declaring the Play Store release corrected. Existing unrelated local SDK 58, growth and chat changes were preserved. No commit, push, production backend deployment or store publication was performed.
