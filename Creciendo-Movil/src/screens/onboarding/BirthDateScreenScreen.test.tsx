import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import {
  BirthDateScreenScreen,
  formatLocalDate,
  formatLocalTime,
  parseLocalDateValue,
} from './BirthDateScreenScreen';

describe('BirthDateScreenScreen Component', () => {
  test('captures optional length and head circumference in cm, including decimal commas', async () => {
    const submit = jest.fn();
    const view = await renderMobile(<BirthDateScreenScreen initialBirthDate="2025-01-01" onSubmitBirthMeasurements={submit} />);
    await fireEvent.changeText(view.getByTestId('birth-length-input'), '49,5');
    await fireEvent.changeText(view.getByTestId('birth-head-input'), '34.2');
    await fireEvent.press(view.getByTestId('continue-button'));
    expect(submit).toHaveBeenCalledWith({ birthLengthCm: 49.5, birthHeadCircumferenceCm: 34.2 });
  });

  test('rejects invalid birth dimensions without advancing or submitting other birth data', async () => {
    const submit = jest.fn(); const next = jest.fn();
    const view = await renderMobile(<BirthDateScreenScreen initialBirthDate="2025-01-01" onSubmitBirthDate={submit} onContinue={next} />);
    await fireEvent.changeText(view.getByTestId('birth-head-input'), '0');
    await fireEvent.press(view.getByTestId('continue-button'));
    expect(submit).not.toHaveBeenCalled(); expect(next).not.toHaveBeenCalled();
    expect(view.getByTestId('birth-head-input').props.value).toBe('0');
  });
  test('renders birth date input field', async () => {
    const { getByTestId, getByText } = await renderMobile(<BirthDateScreenScreen />);

    expect(getByTestId('birth-date-screen')).toBeTruthy();
    expect(getByTestId('birth-date-input')).toBeTruthy();
    expect(getByText('Fecha de Nacimiento')).toBeTruthy();
  });

  test('submits valid birth date format', async () => {
    const onSubmitMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <BirthDateScreenScreen initialBirthDate="2023-05-14" onSubmitBirthDate={onSubmitMock} />
    );

    await act(async () => {
      fireEvent.press(getByTestId('continue-button'));
    });

    expect(onSubmitMock).toHaveBeenCalledWith('2023-05-14', null, null, null);
  });

  test('submits optional birth time, timezone, and weight', async () => {
    const onSubmitMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <BirthDateScreenScreen
        initialBirthDate="2023-05-14"
        initialTimeOfBirth="14:35"
        initialBirthTimeZone="America/Bogota"
        initialBirthWeightGrams={3250}
        onSubmitBirthDate={onSubmitMock}
      />,
    );

    await act(async () => {
      fireEvent.press(getByTestId('continue-button'));
    });

    expect(onSubmitMock).toHaveBeenCalledWith('2023-05-14', '14:35', 'America/Bogota', 3250);
  });

  test('uses the care timezone as the displayed and submitted birth timezone fallback', async () => {
    const onSubmitMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <BirthDateScreenScreen
        initialBirthDate="2023-05-14"
        initialTimeOfBirth="14:35"
        fallbackBirthTimeZone="America/Bogota"
        onSubmitBirthDate={onSubmitMock}
      />,
    );

    expect(getByTestId('birth-timezone-display')).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('continue-button'));
    });

    expect(onSubmitMock).toHaveBeenCalledWith('2023-05-14', '14:35', 'America/Bogota', null);
  });

  test('formats selected date and time without UTC date shifts', () => {
    const date = parseLocalDateValue('2023-05-14');

    expect(date).not.toBeNull();
    expect(formatLocalDate(date as Date)).toBe('2023-05-14');
    expect(formatLocalTime(new Date(2023, 4, 14, 5, 35))).toBe('05:35');
  });

  test('uses native picker triggers and keeps birth timezone read-only', async () => {
    const { getByTestId, queryByTestId } = await renderMobile(
      <BirthDateScreenScreen
        initialBirthDate="2023-05-14"
        fallbackBirthTimeZone="America/Bogota"
      />,
    );

    expect(getByTestId('birth-date-input').props.accessibilityRole).toBe('button');
    expect(getByTestId('birth-time-input').props.accessibilityRole).toBe('button');
    expect(getByTestId('birth-timezone-display')).toBeTruthy();
    expect(queryByTestId('birth-timezone-input')).toBeNull();
  });

  test('rejects a birth weight outside the database range before continuing', async () => {
    const onSubmitMock = jest.fn();
    const { getByTestId, getByText } = await renderMobile(
      <BirthDateScreenScreen initialBirthDate="2023-05-14" onSubmitBirthDate={onSubmitMock} />,
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('birth-weight-input'), '8001');
    });
    await act(async () => {
      fireEvent.press(getByTestId('continue-button'));
    });

    expect(getByText('El peso al nacer debe estar entre 200 y 8000 gramos.')).toBeTruthy();
    expect(onSubmitMock).not.toHaveBeenCalled();
  });
});
