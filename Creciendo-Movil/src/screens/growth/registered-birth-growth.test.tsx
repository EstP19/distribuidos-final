import React from 'react';
import { fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { ExactGrowthScreen } from './ExactGrowthScreen';
import type { AnthropometryMeasurement } from '../../modules/growth/growth-contracts';

const birth = { birthDate: '2026-01-01', birthWeightGrams: 2980, birthLengthCm: 49, headCircumferenceCm: 34.2 };
const followup: AnthropometryMeasurement = { id: 'confirmed-fixture', childId: 'fixture', careSpaceId: 'fixture-space', measurementType: 'WEIGHT', value: '7', unit: 'kg', measuredAt: '2026-08-01T12:00:00Z', localDate: '2026-08-01', source: 'GUARDIAN_OBSERVATION' };

test('a newly registered child shows all birth values without inventing follow-up records', async () => {
  const view = await renderMobile(<ExactGrowthScreen registeredBirth={birth} measurements={[]} summary={{ status: 'ready', points: [] }} />);
  expect(view.getByTestId('growth-observed-chart')).toBeTruthy();
  expect(view.getAllByText('2.98 kg').length).toBeGreaterThan(0);
  expect(view.getByTestId('registered-birth-source')).toBeTruthy();
  expect(view.queryByText('Sin mediciones de seguimiento')).toBeNull();
  expect(view.getByText('Registros (3)')).toBeTruthy();
  expect(view.getByTestId('birth-record-WEIGHT')).toBeTruthy();
  expect(view.getByTestId('birth-record-LENGTH_HEIGHT')).toBeTruthy();
  expect(view.getByTestId('birth-record-HEAD_CIRCUMFERENCE')).toBeTruthy();
  expect(view.queryByText(/Percentil:/)).toBeNull();
  expect(view.getByText('Registro inicial al nacer')).toBeTruthy();
  expect(view.queryByText('Evaluación no disponible para esta métrica')).toBeNull();
  await fireEvent.press(view.getByRole('tab', { name: 'Talla' }));
  expect(view.getAllByText('49 cm').length).toBeGreaterThan(0);
  expect(view.getByText('Registros (1)')).toBeTruthy();
  expect(view.queryByTestId('birth-record-WEIGHT')).toBeNull();
  await fireEvent.press(view.getByRole('tab', { name: 'Cefálico' }));
  expect(view.getAllByText('34.2 cm').length).toBeGreaterThan(0);
  await fireEvent.press(view.getByTestId('toggle-view-mode-btn'));
  expect(view.getByTestId('table-row-registered-birth')).toBeTruthy();
  expect(view.getByText('2026-01-01 · Al nacer')).toBeTruthy();
});

test('lists stored birth facts alongside confirmed follow-up without creating clinical records', async () => {
  const view = await renderMobile(<ExactGrowthScreen registeredBirth={birth} measurements={[followup]} />);
  expect(view.getAllByTestId('growth-observed-point')).toHaveLength(2);
  expect(view.getByTestId('growth-observed-line')).toBeTruthy();
  expect(view.getByText('Registros (4)')).toBeTruthy();
});

test('prefers the confirmed birth-day measurement using its backend local date, not its UTC day', async () => {
  const view = await renderMobile(<ExactGrowthScreen registeredBirth={birth} measurements={[{ ...followup, value: '3.1', measuredAt: '2026-01-02T02:00:00Z', localDate: birth.birthDate }]} />);
  expect(view.getAllByTestId('growth-observed-point')).toHaveLength(1);
  expect(view.queryByTestId('registered-birth-source')).toBeNull();
  expect(view.queryByTestId('birth-record-WEIGHT')).toBeNull();
  expect(view.getByText('Registros (3)')).toBeTruthy();
  expect(view.getAllByText('3.1 kg').length).toBeGreaterThan(0);
});

test.each([
  { birthDate: '2026-01-01', birthWeightGrams: 0, birthLengthCm: Infinity, headCircumferenceCm: NaN },
  { ...birth, birthDate: '2026-02-30' },
])('missing or invalid birth values never become zero-valued chart points: %p', async (metadata) => {
  const view = await renderMobile(<ExactGrowthScreen registeredBirth={metadata} measurements={[]} />);
  expect(view.queryByTestId('growth-observed-point')).toBeNull();
  expect(view.queryByTestId('registered-birth-source')).toBeNull();
  expect(view.getByText('No hay mediciones registradas')).toBeTruthy();
});

test.each([
  { isLoading: true, loadError: undefined, copy: 'Cargando mediciones…' },
  { isLoading: false, loadError: 'NOT_AUTHORIZED', copy: 'No se pudieron cargar las mediciones.' },
])('does not label an unresolved or denied load as an empty history: %p', async ({ copy, ...state }) => {
  const view = await renderMobile(<ExactGrowthScreen registeredBirth={birth} measurements={[]} {...state} />);
  expect(view.getByTestId('growth-observed-empty').props.children).toBe(copy);
  expect(view.queryByTestId('registered-birth-source')).toBeNull();
  expect(view.queryByTestId('birth-record-WEIGHT')).toBeNull();
  expect(view.queryByText('No hay datos registrados para esta gráfica.')).toBeNull();
});
