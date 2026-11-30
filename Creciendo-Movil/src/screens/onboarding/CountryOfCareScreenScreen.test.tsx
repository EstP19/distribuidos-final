import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { CountryOfCareScreenScreen } from './CountryOfCareScreenScreen';

describe('CountryOfCareScreenScreen Component', () => {
  test.each([
    ['country-co-option', 'Selecciona el país de cuidado', 'country-picker-modal'],
    ['tz-selector', 'Selecciona tu zona horaria', 'timezone-picker-modal'],
  ])('Android Back dismisses the %s picker without selecting or continuing', async (selector, title, modal) => {
    const onContinue = jest.fn();
    const view = await renderMobile(<CountryOfCareScreenScreen onContinue={onContinue} />);
    await fireEvent.press(view.getByTestId(selector));
    expect(view.getByText(title)).toBeTruthy();
    await fireEvent(view.getByTestId(modal), 'requestClose');
    expect(view.queryByText(title)).toBeNull();
    expect(onContinue).not.toHaveBeenCalled();
  });
  test('renders country and timezone dropdown selectors', async () => {
    const { getByTestId, getByText } = await renderMobile(<CountryOfCareScreenScreen />);

    expect(getByTestId('country-of-care-screen')).toBeTruthy();
    expect(getByTestId('country-co-option')).toBeTruthy();
    expect(getByTestId('tz-selector')).toBeTruthy();
    expect(getByText('País de cuidado')).toBeTruthy();
    expect(getByText('Zona Horaria')).toBeTruthy();
  });

  test('opens modal and selects country option', async () => {
    const onSelectMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <CountryOfCareScreenScreen onSelectCountry={onSelectMock} />
    );

    await act(async () => {
      fireEvent.press(getByTestId('country-co-option'));
    });

    await act(async () => {
      fireEvent.press(getByTestId('country-us-option'));
    });

    expect(onSelectMock).toHaveBeenCalledWith('US');
  });

  test('commits the displayed default country and timezone before continuing', async () => {
    const onSelectCountry = jest.fn();
    const onSelectTimezone = jest.fn();
    const onContinue = jest.fn();
    const { getByTestId } = await renderMobile(
      <CountryOfCareScreenScreen
        onSelectCountry={onSelectCountry}
        onSelectTimezone={onSelectTimezone}
        onContinue={onContinue}
      />,
    );

    await act(async () => {
      fireEvent.press(getByTestId('continue-button'));
    });

    expect(onSelectCountry).toHaveBeenCalledWith('CO');
    expect(onSelectTimezone).toHaveBeenCalledWith('America/Bogota');
    expect(onContinue).toHaveBeenCalledTimes(1);
  });

});
