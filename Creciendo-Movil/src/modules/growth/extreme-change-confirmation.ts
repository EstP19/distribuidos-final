import { AnthropometryMeasurement, GrowthEvaluationResult } from './growth-contracts';

export interface ExtremeChangeConfirmationState {
  measurement: AnthropometryMeasurement;
  evaluation: GrowthEvaluationResult;
  isConfirmedByGuardian: boolean;
}

export interface ExtremeChangeConfirmationActions {
  confirmValueAsEntered: () => ExtremeChangeConfirmationState;
  editValue: () => null;
  getPediatricianRecommendation: () => string;
}

export function createExtremeChangeConfirmation(
  measurement: AnthropometryMeasurement,
  evaluation: GrowthEvaluationResult
): ExtremeChangeConfirmationActions {
  let confirmed = false;

  return {
    confirmValueAsEntered: () => {
      confirmed = true;
      return {
        measurement,
        evaluation,
        isConfirmedByGuardian: confirmed,
      };
    },
    editValue: () => {
      confirmed = false;
      return null;
    },
    getPediatricianRecommendation: () => {
      return 'Se detectó un cambio significativo en las mediciones anteriores. Por favor verifique el valor en el instrumento de medición. Si el valor es correcto, consulte con su pediatra para una evaluación profesional.';
    },
  };
}
