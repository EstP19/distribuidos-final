import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../../test/render';
import { MilestoneSuggestion } from '../development-contracts';
import { MilestoneSuggestions } from './MilestoneSuggestions';

const sampleSuggestion: MilestoneSuggestion = {
  code: 'MS_MOTOR_01',
  domain: 'GROSS_MOTOR',
  minAgeMonths: 2,
  maxAgeMonths: 4,
  title: 'Sostiene la cabeza erguida',
  description: 'Mantiene erguida la cabeza boca abajo.',
  guidanceText: 'Promueva momentos de tiempo boca abajo.',
  sourceVersion: 'v1.0.0-co',
};

describe('MilestoneSuggestions presentation', () => {
  test('renders empty component when no suggestions exist', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <MilestoneSuggestions suggestions={[]} />
    );

    expect(getByTestId('milestone-suggestions-empty')).toBeTruthy();
    expect(getByText('Sin sugerencias educativas de hitos')).toBeTruthy();
  });

  test('renders milestone suggestions list and clinical safety notice', async () => {
    const onSelectSuggestion = jest.fn();
    const { getByTestId, getByText } = await renderMobile(
      <MilestoneSuggestions
        suggestions={[sampleSuggestion]}
        onSelectSuggestion={onSelectSuggestion}
      />
    );

    expect(getByTestId('milestone-suggestions')).toBeTruthy();
    expect(getByTestId('milestone-card-MS_MOTOR_01')).toBeTruthy();
    expect(getByText('Sostiene la cabeza erguida')).toBeTruthy();
    expect(getByText(/Aviso Clínico/)).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('milestone-card-MS_MOTOR_01'));
    });
    expect(onSelectSuggestion).toHaveBeenCalledWith('MS_MOTOR_01');
  });
});
