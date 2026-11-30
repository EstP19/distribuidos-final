import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { ImmunizationScheduleSummary } from '../../modules/immunization/immunization-contracts';
import { ImmunizationTimelineScreenScreen } from './ImmunizationTimelineScreenScreen';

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
    {
      id: 'd_2',
      vaccineCode: 'PENTA',
      vaccineName: 'Pentavalente',
      doseNumber: 1,
      targetAgeMonths: 2,
      statusCode: 'OVERDUE',
    },
  ],
  evaluatedAt: '2026-03-01T10:00:00Z',
};

describe('ImmunizationTimelineScreenScreen', () => {
  test('renders timeline title, filter bar, and filters doses by status', async () => {
    const { getByTestId, queryByTestId } = await renderMobile(
      <ImmunizationTimelineScreenScreen summary={sampleSummary} />
    );

    expect(getByTestId('timeline-title')).toBeTruthy();
    expect(getByTestId('timeline-filter-bar')).toBeTruthy();
    expect(getByTestId('timeline-item-d_1')).toBeTruthy();
    expect(getByTestId('timeline-item-d_2')).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('filter-applied-btn'));
      await new Promise((r) => setTimeout(r, 50));
    });

    expect(getByTestId('timeline-item-d_1')).toBeTruthy();
    expect(queryByTestId('timeline-item-d_2')).toBeNull();
  });
});
