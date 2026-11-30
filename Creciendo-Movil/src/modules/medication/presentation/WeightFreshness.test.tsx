import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../../test/render';
import { ChildWeightReference, WeightFreshness } from './WeightFreshness';

describe('WeightFreshness', () => {
  test('renders missing weight state', async () => {
    const onUpdateWeight = jest.fn();
    const { getByTestId, getByText } = await renderMobile(
      <WeightFreshness weightRef={null} onUpdateWeight={onUpdateWeight} />
    );

    expect(getByTestId('weight-freshness-missing')).toBeTruthy();
    expect(getByText('Sin Registro Reciente de Peso')).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('update-weight-btn'));
    });
    expect(onUpdateWeight).toHaveBeenCalled();
  });

  test('renders stale weight state', async () => {
    const staleRef: ChildWeightReference = {
      value: 8.5,
      unit: 'kg',
      measuredAt: '2025-10-01T00:00:00Z',
      isStale: true,
      daysOld: 120,
    };

    const { getByTestId, getByText } = await renderMobile(
      <WeightFreshness weightRef={staleRef} />
    );

    expect(getByTestId('weight-freshness-stale')).toBeTruthy();
    expect(getByText('Peso Antiguo / Desactualizado')).toBeTruthy();
    expect(getByText('Hace 120 días')).toBeTruthy();
  });

  test('renders valid weight state', async () => {
    const validRef: ChildWeightReference = {
      value: 10.4,
      unit: 'kg',
      measuredAt: '2026-02-20T00:00:00Z',
      isStale: false,
      daysOld: 4,
    };

    const { getByTestId, getByText } = await renderMobile(
      <WeightFreshness weightRef={validRef} />
    );

    expect(getByTestId('weight-freshness-valid')).toBeTruthy();
    expect(getByText('Peso de Referencia Actualizado')).toBeTruthy();
    expect(getByText('10.4 kg')).toBeTruthy();
  });
});
