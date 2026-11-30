import React from 'react';
import { StyleSheet, View as RNView } from 'react-native';
import { Card, CardContent, Text, View } from '../../../ui';
import { registerWidgetPresenter } from './registry';

export interface VaccinationRowItem {
  id?: string;
  ruleCode?: string;
  seriesCode?: string;
  doseCode?: string;
  doseNumber?: number;
  status?: 'applied' | 'upcoming' | 'due' | 'overdue' | 'not_applicable' | 'review_required' | string;
  statusLabel?: string;
  dueWindow?: {
    text?: string;
    from?: string | null;
    to?: string | null;
  };
}

export interface VaccinationStatusPayload {
  scheme?: string;
  childName?: string;
  title?: string;
  asOfDate?: string;
  countryLabel?: string;
  upToDateCount?: number;
  pendingCount?: number;
  rows?: VaccinationRowItem[];
  table?: {
    rows?: VaccinationRowItem[];
  };
  timeline?: {
    items?: VaccinationRowItem[];
  };
  nextVaccine?: {
    name: string;
    dueDate: string;
  };
  professionalReview?: {
    state: 'not_present' | 'present';
    text?: string | null;
  };
  fallbackText?: string;
}

export interface VaccinationStatusWidgetProps {
  name: string;
  version: string;
  payload: VaccinationStatusPayload;
}

export const VaccinationStatusWidget: React.FC<VaccinationStatusWidgetProps> = ({
  payload,
}) => {
  const rows = payload.rows || payload.table?.rows || payload.timeline?.items || [];

  const appliedCount = payload.upToDateCount !== undefined
    ? payload.upToDateCount
    : rows.filter((r) => r.status === 'applied').length;

  const pendingCount = payload.pendingCount !== undefined
    ? payload.pendingCount
    : rows.filter((r) => r.status === 'due' || r.status === 'upcoming' || r.status === 'overdue').length;

  const titleText = payload.title || `Estado de Vacunación${payload.childName ? ` - ${payload.childName}` : ''}`;
  const subTitle = payload.scheme
    ? `Esquema: ${payload.scheme}`
    : payload.countryLabel
    ? `Esquema ${payload.countryLabel}`
    : 'Esquema Nacional PAI';

  const getStatusBadgeStyle = (status?: string) => {
    switch (status) {
      case 'applied':
        return { bg: '#DCFCE7', text: '#15803D', label: 'Aplicada' };
      case 'overdue':
        return { bg: '#FEE2E2', text: '#B91C1C', label: 'Atrasada' };
      case 'due':
        return { bg: '#FEF3C7', text: '#B45309', label: 'Por aplicar' };
      case 'upcoming':
      default:
        return { bg: '#E0F2FE', text: '#0369A1', label: 'Próxima' };
    }
  };

  return (
    <Card testID="vaccination-status-widget" style={styles.card}>
      <CardContent style={styles.content}>
        <RNView style={styles.headerRow}>
          <Text variant="titleMedium" style={styles.title}>
            {`💉 ${titleText}`}
          </Text>
        </RNView>

        <Text variant="caption" style={styles.subText}>
          {subTitle} {payload.asOfDate ? `· Al ${payload.asOfDate}` : ''}
        </Text>

        <View style={styles.statsRow}>
          <View style={[styles.statBox, styles.statUpToDate]}>
            <Text variant="caption" style={styles.statLabelSuccess}>
              Aplicadas
            </Text>
            <Text variant="bodyLarge" style={styles.statValueSuccess}>
              {appliedCount}
            </Text>
          </View>

          <View style={[styles.statBox, styles.statPending]}>
            <Text variant="caption" style={styles.statLabelPending}>
              Pendientes
            </Text>
            <Text variant="bodyLarge" style={styles.statValuePending}>
              {pendingCount}
            </Text>
          </View>
        </View>

        {rows.length > 0 ? (
          <View style={styles.dosesList}>
            {rows.slice(0, 6).map((item, idx) => {
              const badge = getStatusBadgeStyle(item.status);
              const label = item.statusLabel || badge.label;
              return (
                <RNView key={item.id || idx} style={styles.doseItemRow}>
                  <RNView style={styles.doseInfoCol}>
                    <Text variant="bodyMedium" style={styles.doseName}>
                      {item.doseCode || item.seriesCode || `Dosis ${idx + 1}`}
                    </Text>
                    {item.dueWindow?.text ? (
                      <Text variant="caption" style={styles.doseWindow}>
                        {item.dueWindow.text}
                      </Text>
                    ) : null}
                  </RNView>
                  <RNView style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
                    <Text variant="caption" style={[styles.statusBadgeText, { color: badge.text }]}>
                      {label}
                    </Text>
                  </RNView>
                </RNView>
              );
            })}
            {rows.length > 6 ? (
              <Text variant="caption" style={styles.moreDosesText}>
                +{rows.length - 6} dosis más en el esquema completo
              </Text>
            ) : null}
          </View>
        ) : payload.nextVaccine ? (
          <View style={styles.nextVaccineBanner}>
            <Text variant="caption" style={styles.nextVaccineText}>
              {`Próxima: ${payload.nextVaccine.name} (${payload.nextVaccine.dueDate})`}
            </Text>
          </View>
        ) : null}

        {payload.professionalReview?.state === 'present' && payload.professionalReview.text ? (
          <View style={styles.reviewBanner}>
            <Text variant="caption" style={styles.reviewText}>
              🩺 {payload.professionalReview.text}
            </Text>
          </View>
        ) : null}
      </CardContent>
    </Card>
  );
};

// Register under both canonical and legacy version strings
registerWidgetPresenter('vaccination_status', '1.0.0', VaccinationStatusWidget as any);
registerWidgetPresenter('vaccination_status', 'vaccination.status.v1', VaccinationStatusWidget as any);
registerWidgetPresenter('vaccination.status.v1', 'vaccination.status.v1', VaccinationStatusWidget as any);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
    marginVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  content: {
    padding: 12,
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: '#15803D',
    fontWeight: '700',
    fontSize: 15,
  },
  subText: {
    color: '#16A34A',
    fontSize: 12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  statBox: {
    flex: 1,
    padding: 8,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
  },
  statUpToDate: {
    backgroundColor: '#FFFFFF',
    borderColor: '#DCFCE7',
  },
  statPending: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FEF3C7',
  },
  statLabelSuccess: {
    color: '#15803D',
    fontSize: 11,
  },
  statValueSuccess: {
    fontWeight: '700',
    color: '#15803D',
    marginTop: 2,
  },
  statLabelPending: {
    color: '#B45309',
    fontSize: 11,
  },
  statValuePending: {
    fontWeight: '700',
    color: '#B45309',
    marginTop: 2,
  },
  dosesList: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DCFCE7',
    padding: 6,
    gap: 6,
    marginTop: 4,
  },
  doseItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F0FDF4',
  },
  doseInfoCol: {
    flex: 1,
  },
  doseName: {
    fontWeight: '600',
    color: '#1E293B',
    fontSize: 13,
  },
  doseWindow: {
    color: '#64748B',
    fontSize: 11,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  moreDosesText: {
    textAlign: 'center',
    color: '#16A34A',
    fontSize: 11,
    paddingVertical: 4,
  },
  nextVaccineBanner: {
    backgroundColor: '#DCFCE7',
    padding: 6,
    borderRadius: 6,
  },
  nextVaccineText: {
    color: '#15803D',
    fontWeight: '500',
    fontSize: 12,
  },
  reviewBanner: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FDE68A',
    borderWidth: 1,
    padding: 8,
    borderRadius: 8,
    marginTop: 2,
  },
  reviewText: {
    color: '#92400E',
    fontSize: 12,
    lineHeight: 16,
  },
});
