import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { WelcomeScreenScreen } from './WelcomeScreenScreen';

describe('WelcomeScreenScreen Component', () => {
  test('renders welcome title and information cards', async () => {
    const { getByTestId, getByText } = await renderMobile(<WelcomeScreenScreen />);

    expect(getByTestId('welcome-screen')).toBeTruthy();
    expect(getByText('Todo el crecimiento de tus hijos, en un solo lugar')).toBeTruthy();
    expect(getByText('Comenzar')).toBeTruthy();
  });

  test('triggers onContinue when button is pressed', async () => {
    const onContinueMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <WelcomeScreenScreen onContinue={onContinueMock} />
    );

    await act(async () => {
      fireEvent.press(getByTestId('start-onboarding-button'));
    });

    expect(onContinueMock).toHaveBeenCalledTimes(1);
  });
});
