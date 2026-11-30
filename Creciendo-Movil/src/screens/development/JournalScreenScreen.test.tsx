import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { DevelopmentObservation } from '../../modules/development/development-contracts';
import { JournalScreenScreen } from './JournalScreenScreen';

const sampleObs: DevelopmentObservation = {
  id: 'obs_1',
  childId: 'ch_1',
  careSpaceId: 'cs_1',
  domain: 'GROSS_MOTOR',
  title: 'Sostiene erguida la cabeza',
  description: 'Mantiene erguida la cabeza por más de 10 segundos al estar cargado.',
  observedAt: '2026-03-01T00:00:00Z',
  provenance: 'GUARDIAN_OBSERVATION',
  createdAt: '2026-03-01T00:00:00Z',
};

describe('JournalScreenScreen', () => {
  test('renders empty state when no observations exist', async () => {
    const onNewObservation = jest.fn();
    const { getByTestId, getByText } = await renderMobile(
      <JournalScreenScreen observations={[]} onNewObservation={onNewObservation} />
    );

    expect(getByTestId('journal-screen')).toBeTruthy();
    expect(getByTestId('journal-empty')).toBeTruthy();
    expect(getByText(/Aviso Clínico/)).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('new-observation-btn'));
    });
    expect(onNewObservation).toHaveBeenCalled();
  });

  test('renders observations list and triggers select callback', async () => {
    const onSelectObservation = jest.fn();
    const { getByTestId, getByText } = await renderMobile(
      <JournalScreenScreen
        observations={[sampleObs]}
        onSelectObservation={onSelectObservation}
      />
    );

    expect(getByTestId('observation-card-obs_1')).toBeTruthy();
    expect(getByText('Sostiene erguida la cabeza')).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('observation-card-obs_1'));
    });
    expect(onSelectObservation).toHaveBeenCalledWith('obs_1');
  });
});
