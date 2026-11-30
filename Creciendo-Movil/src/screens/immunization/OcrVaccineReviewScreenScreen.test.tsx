import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { OcrVaccineReviewScreenScreen } from './OcrVaccineReviewScreenScreen';

describe('OcrVaccineReviewScreenScreen', () => {
  test('renders candidates and handles confirm and finish review', async () => {
    const onConfirm = jest.fn();
    const onFinish = jest.fn();

    const { getByTestId, getByText } = await renderMobile(
      <OcrVaccineReviewScreenScreen onConfirmCandidate={onConfirm} onFinishReview={onFinish} />
    );

    expect(getByTestId('ocr-review-title')).toBeTruthy();
    expect(getByText(/BCG Nacimiento/)).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('confirm-ocr-cand-ocr_cand_bcg'));
    });
    expect(onConfirm).toHaveBeenCalledTimes(1);

    await act(async () => {
      fireEvent.press(getByTestId('finish-ocr-review-btn'));
    });
    expect(onFinish).toHaveBeenCalledTimes(1);
  });
});
