import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet } from 'react-native';
import { Button, Card, CardContent, Input, Text, View } from '../../ui';
import { ExtractionDraft, parseExtractionDraft } from '../../modules/documents/document-contracts';

export interface OcrDraftReviewScreenScreenProps {
  readonly documentId?: string;
  readonly draft?: ExtractionDraft;
  readonly sourceImageUri?: string;
  readonly onConfirmCandidates?: (confirmedFields: Readonly<Record<string, string>>) => void;
  readonly onRejectDraft?: () => void;
}

const FIELD_LABELS: Readonly<Record<ExtractionDraft['candidates'][number]['field'], string>> = {
  vaccine_name: 'Nombre de vacuna', vaccine_date: 'Fecha de vacuna', measurement: 'Medición', medication_declaration: 'Declaración de medicación', development_observation: 'Observación de desarrollo', note: 'Nota',
};
const isLocalUri = (value: unknown): value is string => typeof value === 'string' && /^(?:file|content):\/\/[^\s]+$/u.test(value);

export const OcrDraftReviewScreenScreen: React.FC<OcrDraftReviewScreenScreenProps> = ({
  documentId = 'documento privado',
  draft,
  sourceImageUri,
  onConfirmCandidates,
  onRejectDraft,
}) => {
  const parsedDraft = draft ? parseExtractionDraft(draft) : null;
  const candidates = parsedDraft?.ok ? parsedDraft.value.candidates : [];
  const draftInvalid = Boolean(draft && !parsedDraft?.ok);
  const [formValues, setFormValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    candidates.forEach((item, index) => {
      initial[`${item.field}-${index}`] = item.value;
    });
    return initial;
  });
  const [confirmed, setConfirmed] = useState<ReadonlySet<string>>(new Set());

  const handleTextChange = (id: string, text: string) => {
    setFormValues((prev) => ({ ...prev, [id]: text }));
    setConfirmed((prev) => { const next = new Set(prev); next.delete(id); return next; });
  };

  const handleConfirm = () => {
    if (candidates.length === 0 || confirmed.size !== candidates.length || candidates.some((candidate, index) => !formValues[`${candidate.field}-${index}`]?.trim())) return;
    const fields: Record<string, string> = {};
    candidates.forEach((candidate, index) => { fields[candidate.field] = formValues[`${candidate.field}-${index}`]; });
    onConfirmCandidates?.(fields);
  };

  if (draftInvalid) return <View style={styles.container} testID="ocr-invalid-screen"><Card style={styles.headerCard}><CardContent style={styles.headerContent}><Text variant="titleMedium" style={styles.title}>Borrador no válido</Text><Text variant="bodyMedium" colorRole="muted">No se puede mostrar este resultado extraído hasta recibir un borrador válido.</Text>{onRejectDraft && <Button variant="outline" onPress={onRejectDraft} accessibilityLabel="Cerrar borrador no válido">Regresar</Button>}</CardContent></Card></View>;

  return (
    <ScrollView style={styles.container} testID="ocr-draft-review-screen">
      <Card style={styles.headerCard}>
        <CardContent style={styles.headerContent}>
          <Text variant="titleMedium" style={styles.title}>
            Revisar Borrador Extraído (OCR)
          </Text>
          <Text variant="bodyMedium" colorRole="muted">
            La información detectada automáticamente requiere confirmación explícita del cuidador antes de guardarse en el expediente.
          </Text>
          <Text variant="caption" colorRole="muted">Documento: {documentId} · Cada campo debe confirmarse por separado.</Text>
          {isLocalUri(sourceImageUri) && <Image source={{ uri: sourceImageUri }} style={styles.sourceImage} resizeMode="contain" accessibilityLabel="Imagen fuente del documento" testID="ocr-source-image" />}
        </CardContent>
      </Card>

      <View style={styles.fieldsList}>
        {candidates.length === 0 && <Card style={styles.fieldCard} testID="ocr-empty-state"><CardContent><Text variant="bodyMedium" colorRole="muted">No hay datos extraídos para revisar.</Text></CardContent></Card>}
        {candidates.map((candidate, index) => {
          const id = `${candidate.field}-${index}`;
          return <Card key={id} style={styles.fieldCard}>
            <CardContent style={styles.fieldContent}>
              <View style={styles.fieldHeader}>
                <Text variant="bodyMedium" style={styles.fieldLabel}>
                  {FIELD_LABELS[candidate.field]}
                </Text>
                <Text variant="caption" colorRole="info">
                  Confianza: {Math.round(candidate.confidence * 100)}%
                </Text>
              </View>
              <Input
                value={formValues[id]}
                onChangeText={(text) => handleTextChange(id, text)}
                accessibilityLabel={FIELD_LABELS[candidate.field]}
                testID={`ocr-field-input-${id}`}
              />
              <Button variant="outline" onPress={() => setConfirmed((prev) => { const next = new Set(prev); if (next.has(id)) next.delete(id); else next.add(id); return next; })} accessibilityRole="checkbox" accessibilityState={{ checked: confirmed.has(id) }} accessibilityLabel={`Confirmar ${FIELD_LABELS[candidate.field]}`} testID={`ocr-confirm-${id}`}><Text>{confirmed.has(id) ? '☑ ' : '☐ '}Confirmar este campo</Text></Button>
            </CardContent>
          </Card>
        })}
      </View>

      <View style={styles.actionsBar}>
        {onRejectDraft && (
          <Button
            variant="outline"
            onPress={onRejectDraft}
            accessibilityLabel="Descartar borrador extraído"
            testID="ocr-reject-button"
          >
            Descartar Borrador
          </Button>
        )}
        <Button
          variant="default"
          onPress={handleConfirm}
          disabled={candidates.length === 0 || confirmed.size !== candidates.length || candidates.some((candidate, index) => !formValues[`${candidate.field}-${index}`]?.trim())}
          accessibilityLabel="Confirmar y guardar datos verificados"
          testID="ocr-confirm-button"
        >
          Confirmar Datos
        </Button>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#F8FAFC',
  },
  headerCard: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
    marginBottom: 16,
  },
  headerContent: {
    gap: 8,
  },
  sourceImage: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
  },
  title: {
    fontWeight: '700',
    color: '#0F172A',
  },
  fieldsList: {
    gap: 12,
    marginBottom: 24,
  },
  fieldCard: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
  },
  fieldContent: {
    gap: 8,
  },
  fieldHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fieldLabel: {
    fontWeight: '600',
    color: '#0F172A',
  },
  actionsBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginBottom: 32,
  },
});
