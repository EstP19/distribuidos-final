---
id: CR-05-24
title: Complete add-sibling persistence and ordered onboarding route
module: 05-onboarding-care-spaces-and-children
work_unit_type: transport-contract
status: review
execution: sequential
parallel_group: null
depends_on:
  - CR-05-23
blocks: []
external_dependencies:
  - repository: agent-trujillo
    work_unit: AT-11-22
    required_status: review
worker:
  model: gpt-5.6-luna
  reasoning: max
platforms: [ios, android]
ui_strategy:
  base: creciendo-owned
  native_controls: react-native
  navigation: expo-router
clinical_risk: medium
security_risk: high
privacy_risk: high
database_change: false
requires_clinical_approval: false
requires_design_approval: false
device_capabilities: []
offline_behavior: no_offline_write
touches:
  create:
    - src/app/(onboarding)/add-sibling.tsx
    - src/modules/onboarding/add-sibling-client.ts
    - src/screens/onboarding/AddSiblingOnboardingScreen.tsx
  modify:
    - src/app/(app)/children/select.tsx
    - src/modules/onboarding/add-sibling-flow.ts
    - src/modules/platform/api-errors.ts
    - src/screens/onboarding/AllergiesScreenScreen.tsx
    - src/screens/onboarding/BirthDateScreenScreen.tsx
    - src/screens/onboarding/ChildIdentityScreenScreen.tsx
    - src/screens/onboarding/CountryOfCareScreenScreen.tsx
    - src/screens/onboarding/GestationalAgeScreenScreen.tsx
    - src/screens/onboarding/PrematurityQuestionScreenScreen.tsx
    - src/screens/onboarding/ReferenceSexScreenScreen.tsx
    - src/screens/onboarding/ReviewScreenScreen.tsx
  delete: []
  test:
    - src/modules/onboarding/add-sibling-flow.test.ts
    - src/modules/onboarding/add-sibling-client.test.ts
exclusive_paths:
  - src/app/(onboarding)/add-sibling.tsx
  - src/modules/onboarding/add-sibling-client.ts
  - src/screens/onboarding/AddSiblingOnboardingScreen.tsx
forbidden_paths: [.env*, ios/**, android/**]
commit:
  message: "fix(onboarding): persist sibling with ordered care context"
---

## Outcome

The add-child action from an authorized child directory uses a scoped sibling draft, prepopulates country and care timezone from the selected authorized child, requires both values before submission, and sends the dedicated `add-child.v1` command. The native flow presents five logical phases in order: identity, profile, clinical details, care context, and review.

## Evidence and remaining gate

Focused mobile onboarding tests, TypeScript, route, native-only, and scope checks pass. Android development-build acceptance and the linked backend migration remain required before this amendment can be completed; no remote database mutation is authorized by this amendment.
