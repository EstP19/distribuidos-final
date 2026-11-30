import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { MedicationPlanDraft } from '../../modules/medication/plan-flow';
import { DeclaredDoseValidation } from '../../modules/medication/presentation/DeclaredDoseValidation';
import { Button } from '../../ui/button';
import { Card, CardContent } from '../../ui/card';
import { Text } from '../../ui/text';

export interface PlanReviewScreenScreenProps {
  draft: MedicationPlanDraft;
  onConfirmPlan: () => void;
  onBack?: () => void;
  isSubmitting?: boolean;
}

export function PlanReviewScreenScreen({
  draft,
  onConfirmPlan,
  onBack,
  isSubmitting = false,
}: PlanReviewScreenScreenProps): React.JSX.Element {
  const [hasConfirmedGuardian, setHasConfirmedGuardian] = useState(false);

  return (
    <ScrollView style={styles.container} testID="plan-review-screen">
      <Card style={styles.card}>
        <CardContent style={styles.cardContent}>
          <Text style={styles.title}>Revisión de Plan de Medicamento</Text>
          <Text style={styles.subtitle}>
            Verifique todos los campos antes de activar las alertas de recordatorio. Creciendo no receta ni reemplaza al médico.
          </Text>

          <View style={styles.summaryBox}>
            <Text style={styles.summaryTitle}>{draft.medicineName || 'Sin Nombre'}</Text>
            {draft.activeIngredient ? (
              <Text style={styles.fieldLabel}>
                Principio activo: <Text style={styles.fieldValue}>{draft.activeIngredient}</Text>
              </Text>
            ) : null}
            {draft.concentration ? (
              <Text style={styles.fieldLabel}>
                Concentración: <Text style={styles.fieldValue}>{draft.concentration}</Text>
              </Text>
            ) : null}
            <Text style={styles.fieldLabel}>
              Dosis declarada:{' '}
              <Text style={styles.fieldValue}>
                {draft.declaredQuantity} {draft.quantityUnit} ({draft.route})
              </Text>
            </Text>
            <Text style={styles.fieldLabel}>
              Frecuencia:{' '}
              <Text style={styles.fieldValue}>
                {draft.frequencyType === 'EVERY_N_HOURS'
                  ? `Cada ${draft.everyNHours} horas`
                  : draft.frequencyType === 'SPECIFIC_TIMES_DAILY'
                  ? `Horarios: ${draft.scheduleTimes?.join(', ')}`
                  : 'Según necesidad (PRN)'}
              </Text>
            </Text>
            <Text style={styles.fieldLabel}>
              Inicio: <Text style={styles.fieldValue}>{draft.startDate?.split('T')[0]}</Text>
            </Text>
            <Text style={styles.fieldLabel}>
              Origen: <Text style={styles.fieldValue}>{draft.provenance}</Text>
            </Text>
          </View>

          <DeclaredDoseValidation
            validationCode="VALID"
            medicineName={draft.medicineName || ''}
            declaredQuantity={draft.declaredQuantity || 0}
            quantityUnit={draft.quantityUnit || 'ml'}
          />

          <Card
            testID="guardian-confirmation-checkbox"
            style={[
              styles.confirmationCard,
              hasConfirmedGuardian && styles.confirmationCardActive,
            ]}
            onPress={() => setHasConfirmedGuardian(!hasConfirmedGuardian)}
          >
            <CardContent style={styles.confirmationContent}>
              <Text style={styles.checkboxSymbol}>{hasConfirmedGuardian ? '☑️' : '☐'}</Text>
              <Text style={styles.confirmationText}>
                Confirmo como guardián que esta información coincide con las instrucciones médicas o del empaque comercial y asumo la responsabilidad de su registro.
              </Text>
            </CardContent>
          </Card>

          <View style={styles.actionRow}>
            {onBack ? (
              <Button testID="back-btn" variant="outline" onPress={onBack}>
                Atrás
              </Button>
            ) : null}
            <Button
              testID="confirm-plan-btn"
              disabled={!hasConfirmedGuardian || isSubmitting}
              loading={isSubmitting}
              onPress={onConfirmPlan}
            >
              Activar Plan de Medicamento
            </Button>
          </View>
        </CardContent>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    padding: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
    borderWidth: 1,
    borderRadius: 12,
  },
  cardContent: {
    padding: 16,
    gap: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
  },
  subtitle: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 16,
  },
  summaryBox: {
    backgroundColor: '#F3F4F6',
    padding: 14,
    borderRadius: 8,
    gap: 6,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  fieldLabel: {
    fontSize: 13,
    color: '#4B5563',
  },
  fieldValue: {
    fontWeight: '700',
    color: '#111827',
  },
  confirmationCard: {
    backgroundColor: '#FFFFFF',
    borderColor: '#D1D5DB',
    borderWidth: 1,
    borderRadius: 8,
  },
  confirmationCardActive: {
    borderColor: '#0284C7',
    backgroundColor: '#F0F9FF',
  },
  confirmationContent: {
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkboxSymbol: {
    fontSize: 18,
  },
  confirmationText: {
    flex: 1,
    fontSize: 12,
    color: '#374151',
    lineHeight: 16,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 8,
  },
});
