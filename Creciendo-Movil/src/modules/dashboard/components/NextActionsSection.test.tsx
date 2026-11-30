import React from 'react';
import { fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../../test/render';
import { NextActionsSection } from './NextActionsSection';

describe('NextActionsSection Component', () => {
  const sampleActions = [
    { id: 'act_1', title: 'Vacuna Refuerzo', subtitle: 'Pendiente PAI', priority: 'high' as const },
    { id: 'act_2', title: 'Registro Talla', subtitle: 'Mes 15', priority: 'medium' as const },
  ];

  test('renders action items and section header', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <NextActionsSection actions={sampleActions} />
    );

    expect(getByTestId('next-actions-section')).toBeTruthy();
    expect(getByText('Vacuna Refuerzo')).toBeTruthy();
    expect(getByText('Prioritario')).toBeTruthy();
  });

  test('triggers onPressAction when an action is pressed', async () => {
    const onPressMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <NextActionsSection actions={sampleActions} onPressAction={onPressMock} />
    );

    fireEvent.press(getByTestId('action-item-act_1'));

    expect(onPressMock).toHaveBeenCalledWith('act_1');
  });

  test('renders null when actions list is empty', async () => {
    const { queryByTestId } = await renderMobile(<NextActionsSection actions={[]} />);
    expect(queryByTestId('next-actions-section')).toBeNull();
  });
});
