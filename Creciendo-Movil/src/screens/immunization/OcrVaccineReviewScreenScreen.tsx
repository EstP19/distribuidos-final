import React, { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Button } from '../../ui/button';
import { Text } from '../../ui/text';
import {
  OcrVaccineCandidateItem,
  OcrVaccineCandidates,
} from '../../modules/immunization/presentation/OcrVaccineCandidates';

export interface OcrVaccineReviewScreenScreenProps {
  candidates?: OcrVaccineCandidateItem[];
  onConfirmCandidate?: (candidate: OcrVaccineCandidateItem) => void;
  onFinishReview?: () => void;
}

const defaultCandidates: OcrVaccineCandidateItem[] = [
  {
    id: 'ocr_cand_bcg',
    extractedVaccineCode: 'BCG',
    rawText: 'BCG Nacimiento 15/01/2026',
    confidence: 0.95,
    detectedDate: '2026-01-15',
  },
  {
    id: 'ocr_cand_penta1',
    extractedVaccineCode: 'PENTA',
    rawText: 'Pentavalente 1ra dosis 15/03/2026',
    confidence: 0.88,
    detectedDate: '2026-03-15',
  },
];

export function OcrVaccineReviewScreenScreen({
  candidates = defaultCandidates,
  onConfirmCandidate,
  onFinishReview,
}: OcrVaccineReviewScreenScreenProps): React.JSX.Element {
  const [activeCandidates, setActiveCandidates] = useState<OcrVaccineCandidateItem[]>(candidates);

  const handleReject = (id: string) => {
    setActiveCandidates((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title} testID="ocr-review-title">
        Revisión de Vacunas Detectadas
      </Text>
      <Text style={styles.subtitle}>
        Revisa cada una de las vacunas encontradas en el carné. Cada vacuna debe ser validada por el guardián.
      </Text>

      <OcrVaccineCandidates
        candidates={activeCandidates}
        onConfirmCandidate={onConfirmCandidate}
        onRejectCandidate={handleReject}
      />

      <Button testID="finish-ocr-review-btn" style={styles.finishBtn} onPress={onFinishReview}>
        Finalizar Revisión del Carné
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    padding: 16,
    gap: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
  },
  finishBtn: {
    marginTop: 8,
  },
});
