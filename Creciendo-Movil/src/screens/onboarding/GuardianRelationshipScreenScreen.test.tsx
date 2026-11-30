import React from 'react';
import { fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { GuardianRelationshipScreenScreen } from './GuardianRelationshipScreenScreen';

describe('GuardianRelationshipScreenScreen Component', () => {
  test('renders relationship options and disables continue button when unselected', async () => {
    const { getByTestId, getByText } = await renderMobile(<GuardianRelationshipScreenScreen />);

    expect(getByTestId('guardian-relationship-screen')).toBeTruthy();
    expect(getByTestId('rel-mother-option')).toBeTruthy();
    expect(getByTestId('rel-father-option')).toBeTruthy();
    expect(getByText('Madre')).toBeTruthy();
    expect(getByTestId('continue-button').props.accessibilityState?.disabled).toBe(true);
  });

  test('enables continue button when mother option is selected', async () => {
    const onSelectMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <GuardianRelationshipScreenScreen
        initialRelationship="mother"
        onSelectRelationship={onSelectMock}
      />
    );

    fireEvent.press(getByTestId('continue-button'));

    expect(getByTestId('continue-button').props.accessibilityState?.disabled).toBe(false);
  });
});
