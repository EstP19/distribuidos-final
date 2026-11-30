import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { MedicationPlan } from '../../modules/medication/medication-contracts';
import { Button } from '../../ui/button';
import { Card, CardContent } from '../../ui/card';
import { Text } from '../../ui/text';

export interface PlanDetailScreenScreenProps {
  plan: MedicationPlan;
  onEditPlan?: () => void;
  onSuspendPlan?: () => void;
  onViewProvenance?: () => void;
}

export function PlanDetailScreenScreen({
  plan,
  onEditPlan,
  onSuspendPlan,
  onViewProvenance,
}: PlanDetailScreenScreenProps): React.JSX.Element {
  return (
    <ScrollView style={styles.container} testID="plan-detail-screen">
      <Card style={styles.card} testID="plan-info-card">
        <CardContent style={styles.cardContent}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>{plan.medicineName}</Text>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>{plan.planState}</Text>
            </View>
          </View>

          {plan.activeIngredient ? (
            <Text style={styles.fieldLabel}>
              Principio activo: <Text style={styles.fieldValue}>{plan.activeIngredient}</Text>
            </Text>
          ) : null}

          {plan.concentration ? (
            <Text style={styles.fieldLabel}>
              Concentración: <Text style={styles.fieldValue}>{plan.concentration}</Text>
            </Text>
          ) : null}

          <Text style={styles.fieldLabel}>
            Dosis registrada:{' '}
            <Text style={styles.fieldValue}>
              {plan.declaredQuantity} {plan.quantityUnit} ({plan.route})
            </Text>
          </Text>

          <Text style={styles.fieldLabel}>
            Frecuencia:{' '}
            <Text style={styles.fieldValue}>
              {plan.frequencyType === 'EVERY_N_HOURS'
                ? `Cada ${plan.everyNHours} horas`
                : plan.frequencyType === 'SPECIFIC_TIMES_DAILY'
                ? `Horarios: ${plan.scheduleTimes?.join(', ')}`
                : 'Según necesidad (PRN)'}
            </Text>
          </Text>

          <Text style={styles.fieldLabel}>
            Zona horaria: <Text style={styles.fieldValue}>{plan.timezone}</Text>
          </Text>

          <Text style={styles.fieldLabel}>
            Origen de registro: <Text style={styles.fieldValue}>{plan.provenance}</Text>
          </Text>

          {plan.instructions ? (
            <View style={styles.instructionsBox}>
              <Text style={styles.instructionsTitle}>Instrucciones de la receta:</Text>
              <Text style={styles.instructionsText}>{plan.instructions}</Text>
            </View>
          ) : null}

          <View style={styles.disclaimerBox}>
            <Text style={styles.disclaimerText}>
              Nota de seguridad: Esta aplicación únicamente transcribe y organiza la dosis declarada por el guardián o receta. No valida idoneidad ni reemplaza al médico.
            </Text>
          </View>

          <View style={styles.actionColumn}>
            {onViewProvenance ? (
              <Button testID="provenance-btn" variant="outline" onPress={onViewProvenance}>
                Ver Certificado u Origen de Registro
              </Button>
            ) : null}
            {onEditPlan ? (
              <Button testID="edit-plan-btn" variant="outline" onPress={onEditPlan}>
                Editar Plan
              </Button>
            ) : null}
            {onSuspendPlan ? (
              <Button testID="suspend-plan-btn" variant="outline" onPress={onSuspendPlan}>
                Suspender Medicamento
              </Button>
            ) : null}
          </View>
        </CardContent>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
    borderWidth: 1,
    borderRadius: 20,
    padding: 18,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 32,
  },
  cardContent: {
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0F172A',
  },
  statusBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803D',
  },
  fieldLabel: {
    fontSize: 13,
    color: '#64748B',
  },
  fieldValue: {
    fontWeight: '800',
    color: '#0F172A',
  },
  instructionsBox: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
    borderWidth: 1,
    padding: 14,
    borderRadius: 14,
    marginTop: 6,
    gap: 4,
  },
  instructionsTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0F172A',
  },
  instructionsText: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 18,
  },
  disclaimerBox: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
    borderWidth: 1,
    padding: 14,
    borderRadius: 14,
    marginTop: 6,
  },
  disclaimerText: {
    fontSize: 11,
    color: '#92400E',
    lineHeight: 16,
  },
  actionColumn: {
    gap: 10,
    marginTop: 12,
  },
});
