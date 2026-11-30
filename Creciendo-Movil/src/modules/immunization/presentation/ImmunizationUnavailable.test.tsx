import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../../test/render';
import { ImmunizationUnavailable } from './ImmunizationUnavailable';

describe('ImmunizationUnavailable', () => {
  test('renders card with title, abstention message, and handles retry', async () => {
    const onRetry = jest.fn();

    const { getByTestId, getByText } = await renderMobile(
      <ImmunizationUnavailable reason="NETWORK_ERROR" onRetry={onRetry} />
    );

    expect(getByTestId('immunization-unavailable-card')).toBeTruthy();
    expect(getByText('Error de Conexión')).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('retry-unavailable-btn'));
    });
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
