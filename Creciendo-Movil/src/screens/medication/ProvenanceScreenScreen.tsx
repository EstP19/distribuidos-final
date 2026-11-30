import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { MedicationProvenance } from '../../modules/medication/medication-contracts';
import { Button } from '../../ui/button';
import { Card, CardContent } from '../../ui/card';
import { Text } from '../../ui/text';

export interface ProvenanceScreenScreenProps {
  onSelectProvenance: (provenance: MedicationProvenance) => void;
  onCancel?: () => void;
}

export function ProvenanceScreenScreen({
  onSelectProvenance,
  onCancel,
}: ProvenanceScreenScreenProps): React.JSX.Element {
  const [selected, setSelected] = useState<MedicationProvenance | null>(null);

  return (
    <View style={styles.container} testID="provenance-screen">
      <View style={styles.headerSection}>
        <Text style={styles.title}>Origen de la Indicación</Text>
        <Text style={styles.subtitle}>
          Para registrar un plan de medicamentos, indique cuál es la fuente de las instrucciones. Creciendo no prescribe ni calcula medicamentos por su cuenta.
        </Text>
      </View>

      <View style={styles.optionsList}>
        <Card
          testID="provenance-option-PRESCRIPTION_TRANSCRIPTION"
          style={[
            styles.optionCard,
            selected === 'PRESCRIPTION_TRANSCRIPTION' && styles.optionCardSelected,
          ]}
          onPress={() => setSelected('PRESCRIPTION_TRANSCRIPTION')}
        >
          <CardContent style={styles.cardContent}>
            <Text style={styles.optionTitle}>Transcripción de Receta Médica</Text>
            <Text style={styles.optionDescription}>
              Instrucción emitida por un profesional de salud (pediatra o médico tratante).
            </Text>
          </CardContent>
        </Card>

        <Card
          testID="provenance-option-CLINICIAN_ENTRY"
          style={[styles.optionCard, selected === 'CLINICIAN_ENTRY' && styles.optionCardSelected]}
          onPress={() => setSelected('CLINICIAN_ENTRY')}
        >
          <CardContent style={styles.cardContent}>
            <Text style={styles.optionTitle}>Indicación en Consulta Médica Directa</Text>
            <Text style={styles.optionDescription}>
              Instrucciones verbales o escritas entregadas directamente en el centro médico.
            </Text>
          </CardContent>
        </Card>

        <Card
          testID="provenance-option-GUARDIAN_OBSERVATION"
          style={[
            styles.optionCard,
            selected === 'GUARDIAN_OBSERVATION' && styles.optionCardSelected,
          ]}
          onPress={() => setSelected('GUARDIAN_OBSERVATION')}
        >
          <CardContent style={styles.cardContent}>
            <Text style={styles.optionTitle}>Declaración Directa del Guardián (OTC)</Text>
            <Text style={styles.optionDescription}>
              Uso de medicamentos de venta libre según prospecto oficial y criterio del guardián.
            </Text>
          </CardContent>
        </Card>
      </View>

      <View style={styles.warningBox}>
        <Text style={styles.warningText}>
          ⚠️ Advertencia clínica: Creciendo es una herramienta de organización. Si el niño(a) presenta síntomas de alarma o duda de la dosis, consulte inmediatamente a su pediatra o servicio de urgencias.
        </Text>
      </View>

      <View style={styles.footerRow}>
        {onCancel ? (
          <Button testID="cancel-provenance-btn" variant="outline" onPress={onCancel}>
            Cancelar
          </Button>
        ) : null}
        <Button
          testID="continue-provenance-btn"
          disabled={!selected}
          onPress={() => selected && onSelectProvenance(selected)}
        >
          Continuar
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    padding: 16,
  },
  headerSection: {
    marginBottom: 20,
    gap: 6,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
  },
  subtitle: {
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 18,
  },
  optionsList: {
    gap: 12,
  },
  optionCard: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
    borderWidth: 1,
    borderRadius: 12,
  },
  optionCardSelected: {
    borderColor: '#0284C7',
    borderWidth: 2,
    backgroundColor: '#F0F9FF',
  },
  cardContent: {
    padding: 16,
    gap: 4,
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1F2937',
  },
  optionDescription: {
    fontSize: 12,
    color: '#6B7280',
  },
  warningBox: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FCA5A5',
    borderWidth: 1,
    padding: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  warningText: {
    fontSize: 11,
    color: '#991B1B',
    lineHeight: 16,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 'auto',
    paddingTop: 16,
  },
});
