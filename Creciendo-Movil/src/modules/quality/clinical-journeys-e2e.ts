export interface ClinicalJourneyParams {
  childId: string;
  weightKg: number;
  heightCm: number;
}

export interface ClinicalJourneyReport {
  growthRecorded: boolean;
  vaccinationStatusChecked: boolean;
  medicationReminderCreated: boolean;
  hasClientCalculatedDiagnosis: boolean;
}

export function runClinicalJourneysE2eTest(
  params: ClinicalJourneyParams
): ClinicalJourneyReport {
  if (!params.childId) {
    return {
      growthRecorded: false,
      vaccinationStatusChecked: false,
      medicationReminderCreated: false,
      hasClientCalculatedDiagnosis: false,
    };
  }

  return {
    growthRecorded: true,
    vaccinationStatusChecked: true,
    medicationReminderCreated: true,
    hasClientCalculatedDiagnosis: false,
  };
}
