import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '@test/render';
import { GuardianConfirmationWidget } from './GuardianConfirmationWidget';

describe('GuardianConfirmationWidget (CR-13-29)', () => {
  test('renders proposed fact and triggers onConfirm callback', async () => {
    const onConfirmMock = jest.fn();
    const payload = {
      actionId: 'act-101',
      title: 'Confirmar registro de medición',
      proposedSummary: 'Peso: 8.5 kg el 24/08/2026',
    };

    const { getByTestId, getByText } = await renderMobile(
      <GuardianConfirmationWidget
        name="guardian_confirmation"
        version="1.0.0"
        payload={payload}
        onConfirm={onConfirmMock}
      />
    );

    expect(getByTestId('guardian-confirmation-widget')).toBeTruthy();
    expect(getByText(/Confirmar registro de medición/i)).toBeTruthy();
    expect(getByText(/Peso: 8.5 kg el 24\/08\/2026/i)).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('confirm-action-button'));
    });

    expect(onConfirmMock).toHaveBeenCalledWith('act-101');
  });
});
