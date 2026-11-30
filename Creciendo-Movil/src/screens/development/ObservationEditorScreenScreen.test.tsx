import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { ObservationEditorScreenScreen } from './ObservationEditorScreenScreen';

describe('ObservationEditorScreenScreen', () => {
  test('validates inputs and triggers submission on complete form', async () => {
    const onSubmitObservation = jest.fn();
    const onBack = jest.fn();

    const { getByTestId, getByText } = await renderMobile(
      <ObservationEditorScreenScreen
        initialDomain="GROSS_MOTOR"
        onSubmitObservation={onSubmitObservation}
        onBack={onBack}
      />
    );

    // Press continue without entering required title/description
    await act(async () => {
      fireEvent.press(getByTestId('continue-editor-btn'));
    });

    expect(getByText('El título de la observación es obligatorio.')).toBeTruthy();
    expect(getByText('La descripción de la observación es obligatoria.')).toBeTruthy();

    // Fill valid data
    await act(async () => {
      fireEvent.changeText(getByTestId('observation-title-input'), 'Dio 3 pasos solo');
    });

    await act(async () => {
      fireEvent.changeText(
        getByTestId('observation-description-input'),
        'Se soltó del mueble y caminó 3 pasos hacia su papá.'
      );
    });

    await act(async () => {
      fireEvent.press(getByTestId('continue-editor-btn'));
    });

    expect(onSubmitObservation).toHaveBeenCalledWith(
      expect.objectContaining({
        domain: 'GROSS_MOTOR',
        title: 'Dio 3 pasos solo',
        description: 'Se soltó del mueble y caminó 3 pasos hacia su papá.',
      })
    );
  });
});
