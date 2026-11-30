import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { ProvenanceScreenScreen } from './ProvenanceScreenScreen';

describe('ProvenanceScreenScreen', () => {
  test('renders options and disables continue button until selection', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <ProvenanceScreenScreen onSelectProvenance={jest.fn()} />
    );

    expect(getByTestId('provenance-screen')).toBeTruthy();
    expect(getByText('Origen de la Indicación')).toBeTruthy();

    const continueBtn = getByTestId('continue-provenance-btn');
    expect(continueBtn.props.accessibilityState?.disabled).toBe(true);
  });

  test('selects option and triggers callback on continue', async () => {
    const onSelectProvenance = jest.fn();
    const onCancel = jest.fn();

    const { getByTestId } = await renderMobile(
      <ProvenanceScreenScreen
        onSelectProvenance={onSelectProvenance}
        onCancel={onCancel}
      />
    );

    await act(async () => {
      fireEvent.press(getByTestId('provenance-option-PRESCRIPTION_TRANSCRIPTION'));
    });

    const continueBtn = getByTestId('continue-provenance-btn');
    expect(continueBtn.props.accessibilityState?.disabled).toBeFalsy();

    await act(async () => {
      fireEvent.press(continueBtn);
    });
    expect(onSelectProvenance).toHaveBeenCalledWith('PRESCRIPTION_TRANSCRIPTION');

    await act(async () => {
      fireEvent.press(getByTestId('cancel-provenance-btn'));
    });
    expect(onCancel).toHaveBeenCalled();
  });
});
