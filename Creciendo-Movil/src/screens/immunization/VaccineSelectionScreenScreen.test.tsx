import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { VaccineSelectionScreenScreen } from './VaccineSelectionScreenScreen';

describe('VaccineSelectionScreenScreen', () => {
  test('renders title, search input, and selects candidate item', async () => {
    const onSelect = jest.fn();

    const { getByTestId, getByText } = await renderMobile(
      <VaccineSelectionScreenScreen onSelectCandidate={onSelect} />
    );

    expect(getByTestId('vaccine-selection-title')).toBeTruthy();
    expect(getByTestId('search-vaccine-input')).toBeTruthy();
    expect(getByText(/BCG \(Tuberculosis\)/)).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('candidate-card-BCG-1'));
    });

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect.mock.calls[0][0].vaccineCode).toBe('BCG');
  });

  test('filters candidates based on search input query', async () => {
    const { getByTestId, queryByText } = await renderMobile(<VaccineSelectionScreenScreen />);

    await act(async () => {
      fireEvent.changeText(getByTestId('search-vaccine-input'), 'Rotavirus');
    });

    expect(getByTestId('candidate-card-ROTAVIRUS-1')).toBeTruthy();
    expect(queryByText(/BCG \(Tuberculosis\)/)).toBeNull();
  });
});
