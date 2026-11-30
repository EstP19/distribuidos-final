import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { ReferenceSexScreenScreen } from './ReferenceSexScreenScreen';

describe('ReferenceSexScreenScreen Component', () => {
  test('renders female and male reference options', async () => {
    const { getByTestId, getByText } = await renderMobile(<ReferenceSexScreenScreen />);

    expect(getByTestId('reference-sex-screen')).toBeTruthy();
    expect(getByTestId('sex-female-option')).toBeTruthy();
    expect(getByTestId('sex-male-option')).toBeTruthy();
    expect(getByText('Niña')).toBeTruthy();
    expect(getByText('Niño')).toBeTruthy();
    expect(getByTestId('continue-button').props.accessibilityState?.disabled).toBe(true);
  });

  test('enables continue button when female option is selected', async () => {
    const onSelectMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <ReferenceSexScreenScreen onSelectReferenceSex={onSelectMock} />
    );

    await act(async () => {
      fireEvent.press(getByTestId('sex-female-option'));
    });

    expect(onSelectMock).toHaveBeenCalledWith('female');
    expect(getByTestId('continue-button').props.accessibilityState?.disabled).toBe(false);
  });
});
