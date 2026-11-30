import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { DevelopmentObservation } from '../../modules/development/development-contracts';
import { ObservationDetailScreenScreen } from './ObservationDetailScreenScreen';

const sampleObs: DevelopmentObservation = {
  id: 'obs_1',
  childId: 'ch_1',
  careSpaceId: 'cs_1',
  domain: 'GROSS_MOTOR',
  title: 'Sostiene erguida la cabeza',
  description: 'Mantiene erguida la cabeza por más de 10 segundos al estar cargado.',
  observedAt: '2026-03-01T00:00:00Z',
  provenance: 'GUARDIAN_OBSERVATION',
  attachmentIds: ['att_1'],
  createdAt: '2026-03-01T00:00:00Z',
};

describe('ObservationDetailScreenScreen', () => {
  test('renders null state when observation is missing', async () => {
    const onBack = jest.fn();
    const { getByTestId, getByText } = await renderMobile(
      <ObservationDetailScreenScreen observation={null} onBack={onBack} />
    );

    expect(getByTestId('observation-detail-not-found')).toBeTruthy();
    expect(getByText('Observación no encontrada')).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('back-btn'));
    });
    expect(onBack).toHaveBeenCalled();
  });

  test('renders observation details and triggers actions', async () => {
    const onEdit = jest.fn();
    const onDelete = jest.fn();
    const onBack = jest.fn();

    const { getByTestId, getByText } = await renderMobile(
      <ObservationDetailScreenScreen
        observation={sampleObs}
        onEdit={onEdit}
        onDelete={onDelete}
        onBack={onBack}
      />
    );

    expect(getByTestId('observation-detail-screen')).toBeTruthy();
    expect(getByText('Sostiene erguida la cabeza')).toBeTruthy();
    expect(getByText(/Archivos Adjuntos/)).toBeTruthy();
    expect(getByText(/Aviso Clínico/)).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('edit-obs-btn'));
    });
    expect(onEdit).toHaveBeenCalled();

    await act(async () => {
      fireEvent.press(getByTestId('delete-obs-btn'));
    });
    expect(onDelete).toHaveBeenCalled();

    await act(async () => {
      fireEvent.press(getByTestId('back-btn'));
    });
    expect(onBack).toHaveBeenCalled();
  });
});
