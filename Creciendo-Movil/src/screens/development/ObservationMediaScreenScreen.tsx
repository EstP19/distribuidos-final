import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button } from '../../ui/button';
import { Card, CardContent } from '../../ui/card';
import { Text } from '../../ui/text';

export interface ObservationMediaScreenScreenProps {
  initialAttachmentIds?: string[];
  onContinue: (attachmentIds: string[]) => void;
  onBack?: () => void;
}

export function ObservationMediaScreenScreen({
  initialAttachmentIds = [],
  onContinue,
  onBack,
}: ObservationMediaScreenScreenProps): React.JSX.Element {
  const [attachmentIds, setAttachmentIds] = useState<string[]>(initialAttachmentIds);

  const handleAddSampleAttachment = () => {
    const newId = `att_${Date.now()}`;
    setAttachmentIds((prev) => [...prev, newId]);
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachmentIds((prev) => prev.filter((item) => item !== id));
  };

  return (
    <ScrollView style={styles.container} testID="observation-media-screen">
      <Card style={styles.card}>
        <CardContent style={styles.cardContent}>
          <Text style={styles.title}>Adjuntar Fotos o Documentos</Text>
          <Text style={styles.subtitle}>
            Puede agregar elementos multimedia opcionales para ilustrar la observación. Los archivos permanecen privados y protegidos en el espacio de cuidado.
          </Text>

          <View style={styles.noticeBox}>
            <Text style={styles.noticeText}>
              Aviso Clínico y Privacidad: Los archivos adjuntos son exclusivamente de consulta y almacenamiento privado. Ningún modelo de IA o algoritmo infiere diagnósticos o hechos a partir del contenido multimedia.
            </Text>
          </View>

          <Button
            testID="add-attachment-btn"
            variant="outline"
            onPress={handleAddSampleAttachment}
          >
            + Adjuntar Foto o Documento
          </Button>

          {attachmentIds.length > 0 ? (
            <View style={styles.attachmentsList} testID="attachments-list">
              <Text style={styles.listHeader}>Archivos Adjuntos ({attachmentIds.length}):</Text>
              {attachmentIds.map((id, idx) => (
                <View key={id} style={styles.attachmentItem} testID={`attachment-item-${id}`}>
                  <Text style={styles.attachmentName}>Adjunto {idx + 1} ({id})</Text>
                  <Button
                    testID={`remove-attachment-${id}`}
                    variant="outline"
                    onPress={() => handleRemoveAttachment(id)}
                  >
                    Eliminar
                  </Button>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.noAttachmentsText}>No se han adjuntado archivos (opcional).</Text>
          )}

          <View style={styles.actionRow}>
            {onBack ? (
              <Button testID="back-btn" variant="outline" onPress={onBack}>
                Atrás
              </Button>
            ) : null}
            <Button testID="continue-media-btn" onPress={() => onContinue(attachmentIds)}>
              Continuar a Revisión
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
  noticeBox: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FDE68A',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
  },
  noticeText: {
    fontSize: 11,
    color: '#92400E',
    lineHeight: 15,
  },
  attachmentsList: {
    gap: 8,
  },
  listHeader: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
  },
  attachmentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 6,
    padding: 8,
  },
  attachmentName: {
    fontSize: 12,
    color: '#1F2937',
  },
  noAttachmentsText: {
    fontSize: 12,
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 8,
  },
});
