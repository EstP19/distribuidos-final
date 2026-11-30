import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { ImmunizationScheduleSummary } from '../../modules/immunization/immunization-contracts';
import { ImmunizationOverviewScreenScreen } from './ImmunizationOverviewScreenScreen';

const sampleSummary: ImmunizationScheduleSummary = {
  childId: 'ch_1',
  careSpaceId: 'cs_1',
  packageInfo: {
    jurisdiction: 'CO_PAI',
    packageVersion: '2026.1',
    effectiveDate: '2026-01-01',
  },
  doses: [
    {
      id: 'd_1',
      vaccineCode: 'BCG',
      vaccineName: 'BCG',
      doseNumber: 1,
      targetAgeMonths: 0,
      statusCode: 'APPLIED',
    },
  ],
  evaluatedAt: '2026-03-01T10:00:00Z',
};

describe('ImmunizationOverviewScreenScreen', () => {
  test('renders title, package info card, and dose items', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <ImmunizationOverviewScreenScreen summary={sampleSummary} />
    );

    expect(getByTestId('immunization-overview-title')).toBeTruthy();
    expect(getByTestId('package-info-card')).toBeTruthy();
    expect(getByText(/Colombia PAI/)).toBeTruthy();
    expect(getByTestId('dose-card-d_1')).toBeTruthy();
  });

  test('triggers navigation callbacks', async () => {
    const onAdd = jest.fn();
    const onTimeline = jest.fn();

    const { getByTestId } = await renderMobile(
      <ImmunizationOverviewScreenScreen
        summary={sampleSummary}
        onNavigateToAddDose={onAdd}
        onNavigateToTimeline={onTimeline}
      />
    );

    await act(async () => {
      fireEvent.press(getByTestId('add-dose-btn'));
    });
    expect(onAdd).toHaveBeenCalledTimes(1);

    await act(async () => {
      fireEvent.press(getByTestId('timeline-view-btn'));
    });
    expect(onTimeline).toHaveBeenCalledTimes(1);
  });
});
