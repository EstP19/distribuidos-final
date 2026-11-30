import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '../../../ui/button';
import { Card, CardContent } from '../../../ui/card';
import { Text } from '../../../ui/text';

export interface OcrVaccineCandidateItem {
  id: string;
  extractedVaccineCode?: string;
  rawText: string;
  confidence: number; // 0 to 1
  detectedDate?: string;
  lotNumber?: string;
}

export interface OcrVaccineCandidatesProps {
  candidates: OcrVaccineCandidateItem[];
  onConfirmCandidate?: (candidate: OcrVaccineCandidateItem) => void;
  onRejectCandidate?: (candidateId: string) => void;
}

export function OcrVaccineCandidates({
  candidates,
  onConfirmCandidate,
  onRejectCandidate,
}: OcrVaccineCandidatesProps): React.JSX.Element {
  if (!candidates || candidates.length === 0) {
    return (
      <View style={styles.emptyBox} testID="ocr-candidates-empty">
        <Text style={styles.emptyText}>No se detectaron vacunas en la imagen procesada.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container} testID="ocr-candidates-list">
      {candidates.map((cand) => {
        const confidencePct = Math.round(cand.confidence * 100);

        return (
          <Card key={cand.id} style={styles.candidateCard} testID={`ocr-candidate-card-${cand.id}`}>
            <CardContent style={styles.cardContent}>
              <View style={styles.headerRow}>
                <Text style={styles.candidateTitle}>
                  {cand.extractedVaccineCode || 'Vacuna No Identificada'}
                </Text>
                <Text style={styles.confidenceBadge} testID={`confidence-badge-${cand.id}`}>
                  Confianza: {confidencePct}%
                </Text>
              </View>

              <Text style={styles.rawText}>{`Texto detectado: "${cand.rawText}"`}</Text>

              {cand.detectedDate ? (
                <Text style={styles.metaText}>Fecha estimada: {cand.detectedDate}</Text>
              ) : null}

              {cand.lotNumber ? (
                <Text style={styles.metaText}>Lote estimado: {cand.lotNumber}</Text>
              ) : null}

              <Text style={styles.warningBanner}>
                ⚠ Requiere confirmación manual del guardián antes de aplicar a la historia clínica.
              </Text>

              <View style={styles.buttonRow}>
                <Button
                  testID={`confirm-ocr-cand-${cand.id}`}
                  style={styles.confirmBtn}
                  onPress={() => onConfirmCandidate && onConfirmCandidate(cand)}
                >
                  Revisar y Confirmar
                </Button>
                <Button
                  testID={`reject-ocr-cand-${cand.id}`}
                  variant="outline"
                  onPress={() => onRejectCandidate && onRejectCandidate(cand.id)}
                >
                  Descartar
                </Button>
              </View>
            </CardContent>
          </Card>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  emptyBox: {
    padding: 16,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: '#64748B',
  },
  candidateCard: {
    padding: 12,
    backgroundColor: '#F8FAFC',
  },
  cardContent: {
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  candidateTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  confidenceBadge: {
    backgroundColor: '#F3E8FF',
    color: '#6B21A8',
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  rawText: {
    fontSize: 12,
    color: '#334155',
    fontStyle: 'italic',
  },
  metaText: {
    fontSize: 12,
    color: '#475569',
  },
  warningBanner: {
    fontSize: 11,
    color: '#B45309',
    fontWeight: '600',
    marginTop: 2,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  confirmBtn: {
    flex: 1,
  },
});
