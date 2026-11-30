import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../../test/render';
import { AnthropometryMeasurement, BackendGrowthSummaryPoint } from '../growth-contracts';
import { GrowthChart } from './GrowthChart';
import * as ReactNative from 'react-native';
import { DARK_THEME, LIGHT_THEME } from '../../../ui/semantic-theme';

const sampleMeasurements: AnthropometryMeasurement[] = [
  {
    id: 'm_1',
    childId: 'ch_1',
    careSpaceId: 'cs_1',
    measurementType: 'WEIGHT',
    value: 5.2,
    unit: 'kg',
    measuredAt: '2026-02-01T10:00:00Z',
    source: 'GUARDIAN_OBSERVATION',
  },
  {
    id: 'm_2',
    childId: 'ch_1',
    careSpaceId: 'cs_1',
    measurementType: 'WEIGHT',
    value: 6.1,
    unit: 'kg',
    measuredAt: '2026-03-01T10:00:00Z',
    source: 'CLINICIAN_ENTRY',
  },
];

const authorizedPoint: BackendGrowthSummaryPoint = {
  occurredAt: '2026-08-30T12:00:00.000Z',
  measurementType: 'weight',
  value: '6.125',
  unit: 'kg',
  indicator: 'weight_for_age',
  ageBasis: 'chronological',
  ageDays: 240,
  status: 'calculated',
  zScore: '0.1250',
  percentile: '54.9700',
  interpretation: 'within_expected',
  warnings: [],
  provenance: {
    standardKey: 'growth.who_2006',
    standardVersion: '2006.1',
    referenceCode: 'WHO_CHILD_GROWTH',
    citationHandle: 'citation:v1:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  },
};

describe('GrowthChart', () => {
  jest.setTimeout(30_000);

  test('never attaches an assessment to profile metadata even when date and value coincide', async () => {
    const view = await renderMobile(<GrowthChart metricType="WEIGHT" measurements={[]} registeredBirth={{ birthDate: '2026-08-30', birthWeightGrams: 6125 }} summaryStatus="ready" growthPoints={[{ ...authorizedPoint, occurredAt: '2026-08-30T00:00:00Z' }]} />);
    expect(view.getByTestId('registered-birth-source')).toBeTruthy();
    expect(view.queryByText(/Percentil:/)).toBeNull();
    expect(view.queryByText(/Puntaje Z:/)).toBeNull();
  });

  test.each([['light', LIGHT_THEME], ['dark', DARK_THEME]] as const)('adapts the card and graph to %s appearance', async (mode, colors) => {
    const scheme = jest.spyOn(ReactNative, 'useColorScheme').mockReturnValue(mode);
    try {
      const screen = await renderMobile(<GrowthChart metricType="WEIGHT" measurements={sampleMeasurements} />);
      expect(ReactNative.StyleSheet.flatten(screen.getByTestId('growth-chart-card').props.style).backgroundColor).toBe(colors.surface);
      expect(ReactNative.StyleSheet.flatten(screen.getByTestId('growth-chart-card').props.style).borderColor).toBe(colors.cardBorder);
      expect(screen.getByTestId('growth-latest-value').props.fill).toEqual({ type: 0, payload: Number(ReactNative.processColor(colors.textPrimary)) >>> 0 });
    } finally { scheme.mockRestore(); }
  });

  test('plots server-provided age coordinates and never derives age from a birth date in the phone', async () => {
    const screen = await renderMobile(<GrowthChart metricType="WEIGHT" measurements={sampleMeasurements} chart={{ currentAgeCompletedMonths: 7, observations: [{ measurementId: 'm_1', ageMonths: 6, ageBasis: 'chronological' }, { measurementId: 'm_2', ageMonths: 7, ageBasis: 'chronological' }], copy: { summaryTitle: 'Fixture', withinExpected: 'Fixture', reviewRequired: 'Fixture', unavailable: 'Fixture', disclaimer: 'Fixture' } }} />);
    expect(screen.getByTestId('growth-observed-chart').props.accessibilityLabel).toContain('edad en meses');
    expect(screen.getByTestId('growth-observed-line').props.d).toMatch(/^M192 /u);
    expect(screen.queryByTestId('p50-line')).toBeNull();
  });

  test('does not present an earlier evaluation as the evaluation of the latest measurement', async () => {
    const screen = await renderMobile(<GrowthChart metricType="WEIGHT" measurements={sampleMeasurements} growthPoints={[authorizedPoint]} summaryStatus="ready" />);
    expect(screen.queryByText(/Percentil:/u)).toBeNull();
    expect(screen.getByText('Evaluación no disponible para esta métrica')).toBeTruthy();
  });

  test('renders visual mode with title and toggles to table mode', async () => {
    const { getByTestId, queryByTestId } = await renderMobile(
      <GrowthChart metricType="WEIGHT" measurements={sampleMeasurements} />
    );

    expect(getByTestId('growth-chart-card')).toBeTruthy();
    expect(getByTestId('growth-chart-visual')).toBeTruthy();
    expect(getByTestId('growth-chart-unavailable')).toBeTruthy();
    expect(queryByTestId('p97-line')).toBeNull();
    expect(queryByTestId('p50-line')).toBeNull();
    expect(queryByTestId('p3-line')).toBeNull();
    expect(queryByTestId('growth-chart-table')).toBeNull();

    await act(async () => {
      fireEvent.press(getByTestId('toggle-view-mode-btn'));
    });

    expect(getByTestId('growth-chart-table')).toBeTruthy();
    expect(getByTestId('table-row-m_1')).toBeTruthy();
    expect(getByTestId('table-row-m_2')).toBeTruthy();
  });

  test('does not present clinical curve output without an approved backend package', async () => {
    const { getByText, queryByText } = await renderMobile(
      <GrowthChart metricType="WEIGHT" measurements={sampleMeasurements} />
    );

    expect(getByText('Curva comparativa no disponible')).toBeTruthy();
    expect(getByText('No hay una referencia disponible para evaluar estas mediciones.')).toBeTruthy();
    expect(queryByText(/Percentil:/)).toBeNull();
  });

  test('plots recorded values in chronological order even when reference evaluation is unavailable', async () => {
    const screen = await renderMobile(<GrowthChart metricType="WEIGHT" measurements={[sampleMeasurements[1], sampleMeasurements[0]]} />);
    expect(screen.getAllByTestId('growth-observed-point')).toHaveLength(2);
    const line = screen.getByTestId('growth-observed-line').props.d.slice(1).split(' ').map(Number);
    expect(line[0]).toBe(42);
    expect(line[2]).toBe(342);
    expect(line[1]).toBeGreaterThan(line[3]);
    expect(screen.getByTestId('growth-chart-unavailable')).toBeTruthy();
    expect(screen.getByTestId('growth-observed-chart').props.accessibilityLabel).toContain('Ver Tabla');
  });

  test('renders one observation without inventing a trend and ignores invalid or foreign metric values', async () => {
    const screen = await renderMobile(<GrowthChart metricType="WEIGHT" measurements={[
      { ...sampleMeasurements[0], value: '5200', unit: 'g' },
      { ...sampleMeasurements[1], value: Number.NaN },
      { ...sampleMeasurements[1], id: 'wrong-metric', measurementType: 'LENGTH_HEIGHT', unit: 'cm' },
      { ...sampleMeasurements[1], id: 'bad-date', measuredAt: 'invalid' },
    ]} />);
    expect(screen.getAllByTestId('growth-observed-point')).toHaveLength(1);
    expect(screen.getByTestId('growth-observed-point').props.cx).toBe(192);
    expect(screen.queryByTestId('growth-observed-line')).toBeNull();
    await act(async () => { fireEvent.press(screen.getByTestId('toggle-view-mode-btn')); });
    expect(screen.getByText('5200 g')).toBeTruthy();
  });

  test('shows an empty plot when the selected metric has no records', async () => {
    const screen = await renderMobile(<GrowthChart metricType="HEAD_CIRCUMFERENCE" measurements={sampleMeasurements} />);
    expect(screen.getByTestId('growth-observed-empty')).toBeTruthy();
    expect(screen.queryByTestId('growth-observed-line')).toBeNull();
  });

  test('renders authorized backend values exactly and keeps the table as the accessible equivalent', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <GrowthChart
        activeChildName="A"
        metricType="WEIGHT"
        measurements={[...sampleMeasurements, { ...sampleMeasurements[0], id: 'evaluated', value: authorizedPoint.value, measuredAt: authorizedPoint.occurredAt }]}
        growthPoints={[authorizedPoint]}
        summaryStatus="ready"
      />
    );

    expect(getByTestId('growth-chart-ready')).toBeTruthy();
    expect(getByText('6.125 kg')).toBeTruthy();
    expect(getByText('Puntaje Z: 0.1250')).toBeTruthy();
    expect(getByText('Percentil: 54.9700')).toBeTruthy();
    expect(getByText('Fuente: growth.who_2006 2006.1')).toBeTruthy();
    expect(getByText('A')).toBeTruthy();
    expect(getByTestId('toggle-view-mode-btn')).toBeTruthy();
  });

  test('distinguishes loading and service error from an unavailable clinical package', async () => {
    const { getByTestId, rerender } = await renderMobile(
      <GrowthChart metricType="WEIGHT" measurements={sampleMeasurements} summaryStatus="loading" />
    );

    expect(getByTestId('growth-chart-loading')).toBeTruthy();

    await rerender(
      <GrowthChart
        metricType="WEIGHT"
        measurements={sampleMeasurements}
        summaryStatus="error"
        summaryError="Reintenta más tarde."
      />
    );

    expect(getByTestId('growth-chart-summary-error')).toBeTruthy();
  });

  test('labels DEV_ONLY points as local test data', async () => {
    const point: BackendGrowthSummaryPoint = {
      ...authorizedPoint,
      provenance: { ...authorizedPoint.provenance, referenceCode: 'DEV_ONLY_WHO_2006' },
    };
    const { getByTestId, getByText } = await renderMobile(
      <GrowthChart metricType="WEIGHT" measurements={sampleMeasurements} growthPoints={[point]} summaryStatus="ready" />
    );

    expect(getByTestId('growth-dev-only-badge')).toBeTruthy();
    expect(getByText('Entorno local DEV_ONLY')).toBeTruthy();
  });
});

test('observed chart and table remain usable without advertising an unsupported reference curve', async () => {
  const view = await renderMobile(<GrowthChart metricType="WEIGHT" measurements={sampleMeasurements} />);
  expect(view.getAllByTestId('growth-observed-point')).toHaveLength(2);
  expect(view.queryByText('Curva de referencia no disponible')).toBeNull();
  await act(async () => { fireEvent.press(view.getByTestId('toggle-view-mode-btn')); });
  expect(view.getByTestId('table-row-m_1')).toBeTruthy();
});
