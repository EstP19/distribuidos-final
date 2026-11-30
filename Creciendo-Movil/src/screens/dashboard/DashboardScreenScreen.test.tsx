import React from 'react';
import { renderMobile } from '../../../test/render';
import { DashboardScreenScreen } from './DashboardScreenScreen';

const mockProjection = {
  version: 1,
  childSummary: {
    childId: 'ch_1',
    name: 'Mateo',
    ageMonths: 15,
    birthDate: '2023-05-14',
    countryOfCare: 'CO' as const,
    timeZone: 'America/Bogota',
  },
  nextActions: [
    {
      id: 'act_1',
      title: 'Control de desarrollo de los 15 meses',
      subtitle: 'Programar revisión pediátrica',
      priority: 'high' as const,
    },
  ],
  growthPreview: {
    lastWeightKg: 10.2,
    lastHeightCm: 78.5,
    measuredAt: '2026-07-20',
  },
  immunizationPreview: {
    pendingVaccinesCount: 1,
    nextVaccineDate: '2026-09-01',
  },
  medicationPreview: {
    activeMedicationsCount: 0,
  },
  developmentPreview: {
    recentObservationsCount: 3,
  },
  nutritionPreview: {
    ageStage: 'Alimentación Complementaria Avanzada',
  },
  fetchedAt: new Date().toISOString(),
};

describe('DashboardScreenScreen Component', () => {
  test('renders active child summary and next actions when projection is provided', async () => {
    const { getByTestId, getAllByText, getByText } = await renderMobile(
      <DashboardScreenScreen projection={mockProjection} />
    );

    expect(getByTestId('dashboard-screen')).toBeTruthy();
    expect(getAllByText('Mateo').length).toBeGreaterThan(0);
    expect(getByText(/Control de desarrollo de los 15 meses/)).toBeTruthy();
  });

  test('renders empty state when no projection is provided', async () => {
    const { getByTestId, getByText } = await renderMobile(<DashboardScreenScreen />);

    expect(getByTestId('dashboard-empty-state')).toBeTruthy();
    expect(getByText('No hay niño activo')).toBeTruthy();
  });

  test('renders non-diagnostic pediatric disclaimer', async () => {
    const { getByText } = await renderMobile(
      <DashboardScreenScreen projection={mockProjection} />
    );

    expect(getByText(/Creciendo no emite diagnósticos médicos ni prescripciones/)).toBeTruthy();
  });
});

