import React from 'react';
import { fireEvent, act } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { ExactAddChildScreen } from './ExactAddChildScreen';

describe('ExactAddChildScreen', () => {
  test('renders form fields, back button, and validates required fields', async () => {
    const onBack = jest.fn();
    const onSubmit = jest.fn().mockResolvedValue(undefined);

    const { getByText, getByTestId, queryByText } = await renderMobile(
      <ExactAddChildScreen
        isFirstChild={true}
        onBack={onBack}
        onSubmit={onSubmit}
      />
    );

    expect(getByText('Agrega a tu primer hijo')).toBeTruthy();
    expect(getByText('Foto opcional')).toBeTruthy();
    expect(getByText('Nombre *')).toBeTruthy();
    expect(getByText('Fecha de nacimiento *')).toBeTruthy();
    expect(getByText('Sexo *')).toBeTruthy();
    expect(getByText('Niña')).toBeTruthy();
    expect(getByText('Niño')).toBeTruthy();
    expect(getByText('Continuar')).toBeTruthy();
    expect(getByText('Podrás agregar más hijos cuando quieras.')).toBeTruthy();

    // Tap back button
    await act(async () => {
      fireEvent.press(getByTestId('btn-back-add-child'));
    });
    expect(onBack).toHaveBeenCalled();

    // Tap submit with empty name
    await act(async () => {
      fireEvent.changeText(getByTestId('input-child-name'), '');
      fireEvent.press(getByTestId('btn-submit-add-child'));
    });
    expect(getByText('Por favor ingresa el nombre de tu hijo.')).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('fills child details, toggles birth section and submits successfully', async () => {
    const onSubmit = jest.fn().mockResolvedValue(undefined);

    const { getByText, getByTestId } = await renderMobile(
      <ExactAddChildScreen
        isFirstChild={false}
        onBack={jest.fn()}
        onSubmit={onSubmit}
      />
    );

    expect(getByText('Agregar hijo')).toBeTruthy();

    // Type name
    await act(async () => {
      fireEvent.changeText(getByTestId('input-child-name'), 'Martina');
    });

    // Select Niño
    await act(async () => {
      fireEvent.press(getByTestId('seg-male'));
    });

    // Open birth details
    await act(async () => {
      fireEvent.press(getByTestId('toggle-birth-details'));
    });
    expect(getByText('Peso al nacer (kg)')).toBeTruthy();

    // Submit
    await act(async () => {
      fireEvent.press(getByTestId('btn-submit-add-child'));
    });

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        givenNames: 'Martina',
        gender: 'male',
        birthDate: '2026-02-19',
      })
    );
  });
});
