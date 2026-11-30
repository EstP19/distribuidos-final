import React from 'react';
import { fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { OnboardingSuccessScreenScreen } from './OnboardingSuccessScreenScreen';

describe('OnboardingSuccessScreenScreen Component', () => {
  test('renders the confirmed child and care space without fabricated values', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <OnboardingSuccessScreenScreen childName="Luna" careSpaceName="Familia" onGoToDashboard={jest.fn()} />,
    );

    expect(getByTestId('onboarding-success-screen')).toBeTruthy();
    expect(getByText('¡Perfil creado con éxito!')).toBeTruthy();
    expect(getByText('Luna')).toBeTruthy();
    expect(getByText('Familia')).toBeTruthy();
    expect(getByTestId('go-to-dashboard-button')).toBeTruthy();
  });

  test('clears the draft and navigates only once after repeated presses', async () => {
    const onGoToDashboardMock = jest.fn();
    const onClearDraftMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <OnboardingSuccessScreenScreen
        childName="Luna"
        careSpaceName="Familia"
        onClearDraft={onClearDraftMock}
        onGoToDashboard={onGoToDashboardMock}
      />,
    );

    fireEvent.press(getByTestId('go-to-dashboard-button'));
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    fireEvent.press(getByTestId('go-to-dashboard-button'));

    expect(onClearDraftMock).toHaveBeenCalledTimes(1);
    expect(onGoToDashboardMock).toHaveBeenCalledTimes(1);
  });

  test('fails closed when confirmed context is absent', async () => {
    const onGoToDashboardMock = jest.fn();
    const { queryByTestId, getByText } = await renderMobile(
      <OnboardingSuccessScreenScreen onGoToDashboard={onGoToDashboardMock} />,
    );

    expect(getByText('No pudimos confirmar el perfil creado.')).toBeTruthy();
    expect(queryByTestId('go-to-dashboard-button')).toBeNull();
    expect(onGoToDashboardMock).not.toHaveBeenCalled();
  });
});
