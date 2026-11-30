import React from 'react';
import { StyleSheet, View } from 'react-native';
import { MedicationValidationCode } from '../medication-contracts';
import { Card, CardContent } from '../../../ui/card';
import { Text } from '../../../ui/text';

export interface DeclaredDoseValidationProps {
  validationCode: MedicationValidationCode;
  medicineName: string;
  declaredQuantity: number;
  quantityUnit: string;
}

export function DeclaredDoseValidation({
  validationCode,
  medicineName,
  declaredQuantity,
  quantityUnit,
}: DeclaredDoseValidationProps): React.JSX.Element {
  let containerStyle = styles.cardValid;
  let titleText = 'Validación de Dosis Declarada: Conforme';
  let messageText =
    'La dosis declarada se encuentra dentro del rango de referencia del formulario oficial para este medicamento.';

  if (validationCode === 'WEIGHT_OUTDATED') {
    containerStyle = styles.cardWarning;
    titleText = 'Validación Pendiente: Peso Antiguo';
    messageText =
      'No fue posible validar la relación dosis/peso debido a que la última medición de peso registrada es antigua.';
  } else if (validationCode === 'EXCEEDS_LIMIT') {
    containerStyle = styles.cardDanger;
    titleText = '⚠️ Advertencia: Dosis Excede Límite de Referencia';
    messageText =
      'La dosis declarada excede el límite máximo de referencia para esta edad/peso. Verifique con la receta médica o consulte inmediatamente con su pediatra.';
  } else if (validationCode === 'REQUIRES_PROFESSIONAL_REVIEW') {
    containerStyle = styles.cardWarning;
    titleText = 'Requiere Revisión Médica';
    messageText =
      'Las instrucciones registradas requieren confirmación o aclaración con su profesional de salud antes de administrar.';
  }

  return (
    <Card style={[styles.card, containerStyle]} testID="declared-dose-validation-card">
      <CardContent style={styles.cardContent}>
        <Text style={styles.titleText}>{titleText}</Text>
        <Text style={styles.detailText}>
          Medicamento: <Text style={styles.boldText}>{medicineName}</Text> — {declaredQuantity}{' '}
          {quantityUnit}
        </Text>
        <Text style={styles.messageText}>{messageText}</Text>

        <View style={styles.safetyDisclaimer}>
          <Text style={styles.disclaimerText}>
            Aviso Clínico: Creciendo jamás autoriza la administración ni garantiza la seguridad de un medicamento. Toda dosis debe ser prescripta y supervisada por un médico tratante.
          </Text>
        </View>
      </CardContent>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
    borderWidth: 1,
    borderRadius: 12,
  },
  cardValid: {
    backgroundColor: '#F0FDF4',
    borderColor: '#86EFAC',
  },
  cardWarning: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
  },
  cardDanger: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FCA5A5',
  },
  cardContent: {
    padding: 16,
    gap: 8,
  },
  titleText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1F2937',
  },
  detailText: {
    fontSize: 13,
    color: '#4B5563',
  },
  boldText: {
    fontWeight: '700',
    color: '#111827',
  },
  messageText: {
    fontSize: 12,
    color: '#374151',
    lineHeight: 16,
  },
  safetyDisclaimer: {
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: 6,
    borderColor: '#E5E7EB',
    borderWidth: 1,
    marginTop: 4,
  },
  disclaimerText: {
    fontSize: 11,
    color: '#6B7280',
    fontStyle: 'italic',
  },
});
