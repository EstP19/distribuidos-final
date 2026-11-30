import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { MilestoneSuggestion } from '../../modules/development/development-contracts';
import { Button } from '../../ui/button';
import { Card, CardContent } from '../../ui/card';
import { Text } from '../../ui/text';

export interface MilestoneDetailScreenScreenProps {
  milestone: MilestoneSuggestion | null;
  onRecordObservation?: (milestoneCode: string) => void;
  onBack?: () => void;
}

export function MilestoneDetailScreenScreen({
  milestone,
  onRecordObservation,
  onBack,
}: MilestoneDetailScreenScreenProps): React.JSX.Element {
  if (!milestone) {
    return (
      <View style={styles.container} testID="milestone-detail-not-found">
        <Card style={styles.card}>
          <CardContent style={styles.cardContent}>
            <Text style={styles.title}>Hito Educativo no encontrado</Text>
            <Text style={styles.subtitle}>
              El hito solicitado no existe en el paquete clínico cargado.
            </Text>
            {onBack ? (
              <Button testID="back-btn" onPress={onBack}>
                Volver
              </Button>
            ) : null}
          </CardContent>
        </Card>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} testID="milestone-detail-screen">
      <Card style={styles.card}>
        <CardContent style={styles.cardContent}>
          <View style={styles.headerRow}>
            <Text style={styles.domainTag}>{milestone.domain}</Text>
            <Text style={styles.versionTag}>Versión: {milestone.sourceVersion}</Text>
          </View>

          <Text style={styles.title}>{milestone.title}</Text>
          <Text style={styles.ageRange}>
            Rango de edad orientativo: {milestone.minAgeMonths} a {milestone.maxAgeMonths} meses
          </Text>

          <Text style={styles.description}>{milestone.description}</Text>

          <View style={styles.guidanceBox}>
            <View style={styles.guidanceHeader}>
              <Feather name="info" size={16} color="#0284C7" style={{ marginRight: 6 }} />
              <Text style={styles.guidanceTitle}>Orientación y Estímulo Recomendado:</Text>
            </View>
            <Text style={styles.guidanceText}>{milestone.guidanceText}</Text>
          </View>

          <View style={styles.disclaimerBox}>
            <Text style={styles.disclaimerText}>
              Aviso Clínico e Invariante de Salud: Si tiene dudas o inquietudes sobre el desarrollo de su hijo, consulte siempre a su pediatra. Este contenido es puramente educativo y no reemplaza la consulta clínica.
            </Text>
          </View>

          <View style={styles.actionRow}>
            {onBack ? (
              <Button testID="back-btn" variant="outline" onPress={onBack}>
                Atrás
              </Button>
            ) : null}
            {onRecordObservation ? (
              <Button
                testID="record-milestone-obs-btn"
                onPress={() => onRecordObservation(milestone.code)}
              >
                Registrar Observación de este Hito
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
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  domainTag: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0284C7',
    textTransform: 'uppercase',
  },
  versionTag: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
  },
  subtitle: {
    fontSize: 13,
    color: '#6B7280',
  },
  ageRange: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4B5563',
  },
  description: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
  },
  guidanceBox: {
    backgroundColor: '#F0F9FF',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#0284C7',
    gap: 4,
  },
  guidanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  guidanceTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0369A1',
  },
  guidanceText: {
    fontSize: 13,
    color: '#0284C7',
    lineHeight: 18,
  },
  disclaimerBox: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
  },
  disclaimerText: {
    fontSize: 11,
    color: '#1E40AF',
    lineHeight: 15,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 8,
  },
});
