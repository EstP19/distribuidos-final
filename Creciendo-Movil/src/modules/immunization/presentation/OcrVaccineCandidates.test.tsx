import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../../test/render';
import { OcrVaccineCandidates, OcrVaccineCandidateItem } from './OcrVaccineCandidates';

const sampleCandidates: OcrVaccineCandidateItem[] = [
  {
    id: 'ocr_cand_1',
    extractedVaccineCode: 'BCG',
    rawText: 'BCG - Aplicada 01/02/2026',
    confidence: 0.92,
    detectedDate: '2026-02-01',
  },
];

describe('OcrVaccineCandidates', () => {
  test('renders candidate items, confidence badge, and handles confirm/reject press', async () => {
    const onConfirm = jest.fn();
    const onReject = jest.fn();

    const { getByTestId, getByText } = await renderMobile(
      <OcrVaccineCandidates
        candidates={sampleCandidates}
        onConfirmCandidate={onConfirm}
        onRejectCandidate={onReject}
      />
    );

    expect(getByTestId('ocr-candidates-list')).toBeTruthy();
    expect(getByTestId('ocr-candidate-card-ocr_cand_1')).toBeTruthy();
    expect(getByText(/Confianza: 92%/)).toBeTruthy();
    expect(getByText(/Requiere confirmación manual del guardián/)).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('confirm-ocr-cand-ocr_cand_1'));
    });
    expect(onConfirm).toHaveBeenCalledWith(sampleCandidates[0]);

    await act(async () => {
      fireEvent.press(getByTestId('reject-ocr-cand-ocr_cand_1'));
    });
    expect(onReject).toHaveBeenCalledWith('ocr_cand_1');
  });

  test('renders empty state when candidates list is empty', async () => {
    const { getByTestId } = await renderMobile(<OcrVaccineCandidates candidates={[]} />);

    expect(getByTestId('ocr-candidates-empty')).toBeTruthy();
  });
});
