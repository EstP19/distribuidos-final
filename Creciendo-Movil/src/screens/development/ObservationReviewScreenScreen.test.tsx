import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { DevelopmentObservationDraft } from '../../modules/development/observation-flow';
import { ObservationReviewScreenScreen } from './ObservationReviewScreenScreen';

const sampleDraft: DevelopmentObservationDraft = {
  domain: 'GROSS_MOTOR',
  title: 'Primeros pasos',
  description: 'Caminó libremente por la sala.',
  observedAt: '2026-03-01',
};

describe('ObservationReviewScreenScreen', () => {
  test('renders review summary and triggers confirm callback', async () => {
    const onConfirmSave = jest.fn();
    const onBack = jest.fn();

    const { getByTestId, getByText } = await renderMobile(
      <ObservationReviewScreenScreen
        draft={sampleDraft}
        onConfirmSave={onConfirmSave}
        onBack={onBack}
      />
    );

    expect(getByTestId('observation-review-screen')).toBeTruthy();
    expect(getByText('Primeros pasos')).toBeTruthy();
    expect(getByText('Caminó libremente por la sala.')).toBeTruthy();
    expect(getByText(/Aviso Clínico/)).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('confirm-save-btn'));
    });
    expect(onConfirmSave).toHaveBeenCalled();

    await act(async () => {
      fireEvent.press(getByTestId('back-btn'));
    });
    expect(onBack).toHaveBeenCalled();
  });
});
