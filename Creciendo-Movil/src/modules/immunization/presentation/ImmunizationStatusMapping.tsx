import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, CardContent } from '../../../ui/card';
import { Text } from '../../../ui/text';
import { VaccineDoseStatus, VaccineDoseStatusCode } from '../immunization-contracts';

export interface ImmunizationStatusMappingProps {
  doseStatus: VaccineDoseStatus;
}

export function ImmunizationStatusMapping({
  doseStatus,
}: ImmunizationStatusMappingProps): React.JSX.Element {
  const getStatusPresentation = (code: VaccineDoseStatusCode) => {
    switch (code) {
      case 'APPLIED':
        return {
          bg: '#DCFCE7',
          borderColor: '#86EFAC',
          textColor: '#166534',
          label: 'Aplicada',
          iconSymbol: '✓',
          description: 'Dosis registrada y confirmada en el esquema.',
        };
      case 'UPCOMING':
        return {
          bg: '#EFF6FF',
          borderColor: '#BFDBFE',
          textColor: '#1E40AF',
          label: 'Próxima (A tiempo)',
          iconSymbol: '📅',
          description: 'Dosis programada según el esquema oficial.',
        };
      case 'PENDING':
        return {
          bg: '#F8FAFC',
          borderColor: '#E2E8F0',
          textColor: '#475569',
          label: 'Pendiente',
          iconSymbol: '⏳',
          description: 'Pendiente por aplicar cuando corresponda la edad objetivo.',
        };
      case 'OVERDUE':
        return {
          bg: '#FEE2E2',
          borderColor: '#FCA5A5',
          textColor: '#991B1B',
          label: 'Atrasada',
          iconSymbol: '⚠️',
          description: 'Dosis pendiente fuera del tiempo ideal. Se sugiere consultar con su pediatra.',
        };
      case 'NOT_APPLICABLE':
        return {
          bg: '#F1F5F9',
          borderColor: '#CBD5E1',
          textColor: '#64748B',
          label: 'No aplicable',
          iconSymbol: '⚪',
          description: 'Esta dosis no aplica según el antecedente del menor.',
        };
      case 'DECLARED_CONTRAINDICATION':
        return {
          bg: '#FEF3C7',
          borderColor: '#FDE68A',
          textColor: '#92400E',
          label: 'Contraindicación Declarada',
          iconSymbol: '🚫',
          description: 'Registrada contraindicación médica previa.',
        };
      case 'NEEDS_REVIEW':
        return {
          bg: '#F3E8FF',
          borderColor: '#E9D5FF',
          textColor: '#6B21A8',
          label: 'Requiere Revisión',
          iconSymbol: '🔍',
          description: 'Se recomienda revisión por profesional de la salud.',
        };
    }
  };

  const presentation = getStatusPresentation(doseStatus.statusCode);

  return (
    <Card style={styles.card} testID={`dose-card-${doseStatus.id}`}>
      <CardContent style={styles.content}>
        <View style={styles.headerRow}>
          <View style={styles.titleBox}>
            <Text style={styles.vaccineName} testID="vaccine-name-text">
              {doseStatus.vaccineName} (Dosis {doseStatus.doseNumber})
            </Text>
            <Text style={styles.targetAgeText}>
              Edad objetivo: {doseStatus.targetAgeMonths} meses
            </Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: presentation.bg, borderColor: presentation.borderColor },
            ]}
            testID="status-badge"
          >
            <Text style={[styles.statusSymbol, { color: presentation.textColor }]}>
              {presentation.iconSymbol}
            </Text>
            <Text style={[styles.statusText, { color: presentation.textColor }]} testID="status-label-text">
              {presentation.label}
            </Text>
          </View>
        </View>

        <Text style={styles.descriptionText}>{presentation.description}</Text>

        {doseStatus.appliedDate && (
          <Text style={styles.metaText} testID="applied-date-text">
            Fecha de aplicación: {doseStatus.appliedDate.substring(0, 10)}
          </Text>
        )}

        {doseStatus.dueDate && doseStatus.statusCode !== 'APPLIED' && (
          <Text style={styles.metaText} testID="due-date-text">
            Fecha sugerida: {doseStatus.dueDate.substring(0, 10)}
          </Text>
        )}
      </CardContent>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  content: {
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  titleBox: {
    flex: 1,
    gap: 3,
  },
  vaccineName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  targetAgeText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    gap: 4,
  },
  statusSymbol: {
    fontSize: 12,
    fontWeight: '700',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
  },
  descriptionText: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 16,
  },
  metaText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0284C7',
    marginTop: 2,
  },
});
