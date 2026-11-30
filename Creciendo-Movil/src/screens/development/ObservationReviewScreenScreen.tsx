import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { DevelopmentObservationDraft } from '../../modules/development/observation-flow';
import { Button } from '../../ui/button';
import { Card, CardContent } from '../../ui/card';
import { Text } from '../../ui/text';

export interface ObservationReviewScreenScreenProps {
  draft: DevelopmentObservationDraft;
  childName?: string;
  isSubmitting?: boolean;
  onConfirmSave: () => void;
  onBack?: () => void;
}

export function ObservationReviewScreenScreen({
  draft,
  childName = 'Niño Activo',
  isSubmitting = false,
  onConfirmSave,
  onBack,
}: ObservationReviewScreenScreenProps): React.JSX.Element {
  return (
    <ScrollView style={styles.container} testID="observation-review-screen">
      <Card style={styles.card}>
        <CardContent style={styles.cardContent}>
          <Text style={styles.title}>Revisar y Confirmar Observación</Text>
          <Text style={styles.subtitle}>
            Verifique la información registrada antes de guardarla en el historial de desarrollo de {childName}.
          </Text>

          <View style={styles.reviewSection}>
            <View style={styles.row}>
              <Text style={styles.label}>Niño / Ámbito:</Text>
              <Text style={styles.value}>{childName}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Área de Desarrollo:</Text>
              <Text style={styles.value}>{draft.domain || 'No especificada'}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Fecha de Observación:</Text>
              <Text style={styles.value}>{draft.observedAt || 'Hoy'}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Título:</Text>
              <Text style={styles.valueBold}>{draft.title}</Text>
            </View>
            <View style={styles.rowColumn}>
              <Text style={styles.label}>Descripción:</Text>
              <Text style={styles.descriptionValue}>{draft.description}</Text>
            </View>
            {draft.attachmentIds && draft.attachmentIds.length > 0 ? (
              <View style={styles.row}>
                <Text style={styles.label}>Archivos Adjuntos:</Text>
                <Text style={styles.value}>{draft.attachmentIds.length} elemento(s)</Text>
              </View>
            ) : null}
            <View style={styles.row}>
              <Text style={styles.label}>Origen de Datos:</Text>
              <Text style={styles.value}>Observación del Guardián</Text>
            </View>
          </View>

          <View style={styles.disclaimerBox}>
            <Text style={styles.disclaimerText}>
              Aviso Clínico: Al guardar esta observación, usted confirma que representa su registro personal del desarrollo del niño. No constituye una evaluación oficial EAD-3 ni un diagnóstico pediátrico.
            </Text>
          </View>

          <View style={styles.actionRow}>
            {onBack ? (
              <Button testID="back-btn" variant="outline" onPress={onBack} disabled={isSubmitting}>
                Atrás
              </Button>
            ) : null}
            <Button
              testID="confirm-save-btn"
              onPress={onConfirmSave}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Guardando...' : 'Confirmar y Guardar'}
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
  reviewSection: {
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 12,
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowColumn: {
    gap: 4,
  },
  label: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
  },
  value: {
    fontSize: 12,
    color: '#1F2937',
  },
  valueBold: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
  },
  descriptionValue: {
    fontSize: 13,
    color: '#374151',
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
    gap: 12,
    marginTop: 8,
  },
});
