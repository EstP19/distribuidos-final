import React from 'react';
import { fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { ChildSelectorScreenScreen } from './ChildSelectorScreenScreen';

const mockChildren = [
  { childId: '00000000-0000-4000-8000-000000000001', childFirstName: 'Mateo', birthDate: '2023-05-14', careSpaceId: '00000000-0000-4000-8000-000000000010', careSpaceName: 'Casa', countryOfCare: 'CO' as const, timeZone: 'America/Bogota' },
  { childId: '00000000-0000-4000-8000-000000000002', childFirstName: 'Sofia', birthDate: '2025-01-10', careSpaceId: '00000000-0000-4000-8000-000000000010', careSpaceName: 'Casa', countryOfCare: 'CO' as const, timeZone: 'America/Bogota' },
];

describe('ChildSelectorScreenScreen Component', () => {
  test('renders title and children items', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <ChildSelectorScreenScreen childrenList={mockChildren} />
    );

    expect(getByTestId('child-selector-screen')).toBeTruthy();
    expect(getByText('Seleccionar niño/a')).toBeTruthy();
    expect(getByTestId('child-item-00000000-0000-4000-8000-000000000001')).toBeTruthy();
    expect(getByTestId('child-item-00000000-0000-4000-8000-000000000002')).toBeTruthy();
  });

  test('triggers onSelectChild when a child card is pressed', async () => {
    const onSelectMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <ChildSelectorScreenScreen childrenList={mockChildren} onSelectChild={onSelectMock} />
    );

    fireEvent.press(getByTestId('child-item-00000000-0000-4000-8000-000000000002'));

    expect(onSelectMock).toHaveBeenCalledWith(mockChildren[1]);
  });

  test('triggers onAddSibling when add sibling button is pressed', async () => {
    const onAddSiblingMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <ChildSelectorScreenScreen childrenList={mockChildren} onAddSibling={onAddSiblingMock} />
    );

    fireEvent.press(getByTestId('add-sibling-button'));

    expect(onAddSiblingMock).toHaveBeenCalledTimes(1);
  });
});
