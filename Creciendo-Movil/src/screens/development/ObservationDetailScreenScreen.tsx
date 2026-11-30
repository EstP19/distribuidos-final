import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { DevelopmentObservation } from '../../modules/development/development-contracts';
import { Button } from '../../ui/button';
import { Card, CardContent } from '../../ui/card';
import { Text } from '../../ui/text';

export interface ObservationDetailScreenScreenProps {
  observation: DevelopmentObservation | null;
  onEdit?: () => void;
  onDelete?: () => void;
  onBack?: () => void;
}

export function ObservationDetailScreenScreen({
  observation,
  onEdit,
  onDelete,
  onBack,
}: ObservationDetailScreenScreenProps): React.JSX.Element {
  if (!observation) {
    return (
      <View style={styles.container} testID="observation-detail-not-found">
        <Card style={styles.card}>
          <CardContent style={styles.cardContent}>
            <Text style={styles.title}>Observación no encontrada</Text>
            <Text style={styles.subtitle}>
              La observación solicitada no existe o no tiene permisos en el espacio de cuidado activo.
            </Text>
            {onBack ? (
              <Button testID="back-btn" onPress={onBack}>
                Volver al Diario
              </Button>
            ) : null}
          </CardContent>
        </Card>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} testID="observation-detail-screen">
      <Card style={styles.card}>
        <CardContent style={styles.cardContent}>
          <View style={styles.headerRow}>
            <Text style={styles.domainBadge}>{observation.domain}</Text>
            <Text style={styles.dateText}>{observation.observedAt.split('T')[0]}</Text>
          </View>

          <Text style={styles.title}>{observation.title}</Text>
          <Text style={styles.description}>{observation.description}</Text>

          {observation.attachmentIds && observation.attachmentIds.length > 0 ? (
            <View style={styles.attachmentsBox}>
              <Text style={styles.attachmentsHeader}>
                Archivos Adjuntos ({observation.attachmentIds.length}):
              </Text>
              {observation.attachmentIds.map((id) => (
                <Text key={id} style={styles.attachmentId}>
                  • Adjunto ID: {id}
                </Text>
              ))}
            </View>
          ) : null}

          <View style={styles.provenanceBox}>
            <Text style={styles.provenanceLabel}>Origen del Registro:</Text>
            <Text style={styles.provenanceValue}>
              {observation.provenance === 'GUARDIAN_OBSERVATION'
                ? 'Observación del Guardián'
                : observation.provenance}
            </Text>
          </View>

          <View style={styles.disclaimerBox}>
            <Text style={styles.disclaimerText}>
              Aviso Clínico: Este registro es estrictamente observacional y educacional. No representa un diagnóstico médico ni altera evaluaciones estandarizadas EAD-3.
            </Text>
          </View>

          <View style={styles.actionRow}>
            {onBack ? (
              <Button testID="back-btn" variant="outline" onPress={onBack}>
                Atrás
              </Button>
            ) : null}
            {onEdit ? (
              <Button testID="edit-obs-btn" variant="outline" onPress={onEdit}>
                Editar
              </Button>
            ) : null}
            {onDelete ? (
              <Button testID="delete-obs-btn" variant="outline" onPress={onDelete}>
                Eliminar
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
  domainBadge: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0284C7',
    textTransform: 'uppercase',
  },
  dateText: {
    fontSize: 12,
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
  description: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
  },
  attachmentsBox: {
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 10,
    gap: 4,
  },
  attachmentsHeader: {
    fontSize: 12,
    fontWeight: '700',
    color: '#374151',
  },
  attachmentId: {
    fontSize: 11,
    color: '#6B7280',
  },
  provenanceBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderColor: '#E5E7EB',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
  },
  provenanceLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  provenanceValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#111827',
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
