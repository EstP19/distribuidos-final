import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../../test/render';
import { Ead3BoundaryScreen } from './Ead3BoundaryScreen';

describe('Ead3BoundaryScreen', () => {
  test('renders EAD-3 professional boundary text and handles back action', async () => {
    const onBack = jest.fn();
    const { getByTestId, getByText } = await renderMobile(
      <Ead3BoundaryScreen onBack={onBack} />
    );

    expect(getByTestId('ead3-boundary-screen')).toBeTruthy();
    expect(getByText('Límite Clínico EAD-3')).toBeTruthy();
    expect(getByText(/Escala Abreviada de Desarrollo 3/)).toBeTruthy();
    expect(getByText(/Creciendo NO califica, no autoevalúa/)).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('back-btn'));
    });
    expect(onBack).toHaveBeenCalled();
  });
});
