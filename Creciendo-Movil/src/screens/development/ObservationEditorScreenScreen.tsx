import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { DevelopmentDomain } from '../../modules/development/development-contracts';
import { DevelopmentObservationDraft, validateObservationDraft } from '../../modules/development/observation-flow';
import { Button } from '../../ui/button';
import { Card, CardContent } from '../../ui/card';
import { Input } from '../../ui/input';
import { Text } from '../../ui/text';

export interface ObservationEditorScreenScreenProps {
  initialDomain: DevelopmentDomain;
  initialDraft?: Partial<DevelopmentObservationDraft>;
  onSubmitObservation: (draft: DevelopmentObservationDraft) => void;
  onBack?: () => void;
}

export function ObservationEditorScreenScreen({
  initialDomain,
  initialDraft,
  onSubmitObservation,
  onBack,
}: ObservationEditorScreenScreenProps): React.JSX.Element {
  const [title, setTitle] = useState(initialDraft?.title || '');
  const [description, setDescription] = useState(initialDraft?.description || '');
  const [observedAt, setObservedAt] = useState(
    initialDraft?.observedAt || new Date().toISOString().split('T')[0]
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleContinue = () => {
    const draft: DevelopmentObservationDraft = {
      domain: initialDomain,
      title,
      description,
      observedAt,
    };

    const validation = validateObservationDraft(draft);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    onSubmitObservation(draft);
  };

  return (
    <ScrollView style={styles.container} testID="observation-editor-screen">
      <Card style={styles.card}>
        <CardContent style={styles.cardContent}>
          <Text style={styles.title}>Detalles de la Observación</Text>
          <Text style={styles.subtitle}>
            Registre la observación realizada por el guardián. Esta información es exclusivamente educacional y narrativa.
          </Text>

          <Input
            testID="observation-title-input"
            label="Título de la Observación"
            placeholder="Ej: Caminó 3 pasos independientes"
            value={title}
            onChangeText={setTitle}
            error={errors.title}
          />

          <Input
            testID="observation-description-input"
            label="Descripción o Notas"
            placeholder="Describa el comportamiento o hito observado..."
            value={description}
            onChangeText={setDescription}
            error={errors.description}
            multiline
            numberOfLines={4}
          />

          <Input
            testID="observation-date-input"
            label="Fecha de la Observación (YYYY-MM-DD)"
            placeholder="2026-03-01"
            value={observedAt}
            onChangeText={setObservedAt}
            error={errors.observedAt}
          />

          <View style={styles.actionRow}>
            {onBack ? (
              <Button testID="back-btn" variant="outline" onPress={onBack}>
                Atrás
              </Button>
            ) : null}
            <Button testID="continue-editor-btn" onPress={handleContinue}>
              Continuar a Adjuntos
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
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 8,
  },
});
