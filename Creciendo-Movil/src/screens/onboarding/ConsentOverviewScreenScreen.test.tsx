import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { ConsentOverviewScreenScreen } from './ConsentOverviewScreenScreen';

describe('ConsentOverviewScreenScreen Component', () => {
  test('renders transparency and privacy cards', async () => {
    const { getByTestId, getByText } = await renderMobile(<ConsentOverviewScreenScreen />);

    expect(getByTestId('consent-overview-screen')).toBeTruthy();
    expect(getByText('Uso de Datos y Transparencia')).toBeTruthy();
    expect(getByText('Revisar Términos y Consentimiento')).toBeTruthy();
  });

  test('triggers onContinue when button is pressed', async () => {
    const onContinueMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <ConsentOverviewScreenScreen onContinue={onContinueMock} />
    );

    await act(async () => {
      fireEvent.press(getByTestId('continue-button'));
    });

    expect(onContinueMock).toHaveBeenCalledTimes(1);
  });
});
