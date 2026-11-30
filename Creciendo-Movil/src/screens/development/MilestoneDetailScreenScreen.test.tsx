import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { MilestoneSuggestion } from '../../modules/development/development-contracts';
import { MilestoneDetailScreenScreen } from './MilestoneDetailScreenScreen';

const sampleMilestone: MilestoneSuggestion = {
  code: 'MS_MOTOR_01',
  domain: 'GROSS_MOTOR',
  minAgeMonths: 2,
  maxAgeMonths: 4,
  title: 'Sostiene la cabeza erguida',
  description: 'Mantiene erguida la cabeza boca abajo.',
  guidanceText: 'Promueva momentos de tiempo boca abajo.',
  sourceVersion: 'v1.0.0-co',
};

describe('MilestoneDetailScreenScreen', () => {
  test('renders null state when milestone is missing', async () => {
    const onBack = jest.fn();
    const { getByTestId, getByText } = await renderMobile(
      <MilestoneDetailScreenScreen milestone={null} onBack={onBack} />
    );

    expect(getByTestId('milestone-detail-not-found')).toBeTruthy();
    expect(getByText('Hito Educativo no encontrado')).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('back-btn'));
    });
    expect(onBack).toHaveBeenCalled();
  });

  test('renders milestone education details and action button', async () => {
    const onRecordObservation = jest.fn();
    const onBack = jest.fn();

    const { getByTestId, getByText } = await renderMobile(
      <MilestoneDetailScreenScreen
        milestone={sampleMilestone}
        onRecordObservation={onRecordObservation}
        onBack={onBack}
      />
    );

    expect(getByTestId('milestone-detail-screen')).toBeTruthy();
    expect(getByText('Sostiene la cabeza erguida')).toBeTruthy();
    expect(getByText(/Orientación y Estímulo Recomendado/)).toBeTruthy();
    expect(getByText(/Aviso Clínico e Invariante de Salud/)).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('record-milestone-obs-btn'));
    });
    expect(onRecordObservation).toHaveBeenCalledWith('MS_MOTOR_01');

    await act(async () => {
      fireEvent.press(getByTestId('back-btn'));
    });
    expect(onBack).toHaveBeenCalled();
  });
});
