import React from 'react';
import { fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../../test/render';
import { ImmunizationPreviewSection } from './ImmunizationPreviewSection';

describe('ImmunizationPreviewSection Component', () => {
  test('renders pending vaccines status and country schedule', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <ImmunizationPreviewSection
        immunizationData={{
          pendingVaccinesCount: 2,
          nextVaccineDate: '2026-09-15',
          countryOfCare: 'CO',
        }}
      />
    );

    expect(getByTestId('immunization-preview-section')).toBeTruthy();
    expect(getByText(/Pendientes registradas: 2/)).toBeTruthy();
    expect(getByText(/Vacunación \(PAI\)/)).toBeTruthy();
  });

  test('triggers onViewSchedule when button is pressed', async () => {
    const onViewMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <ImmunizationPreviewSection onViewSchedule={onViewMock} />
    );

    fireEvent.press(getByTestId('view-immunization-schedule-button'));

    expect(onViewMock).toHaveBeenCalledTimes(1);
  });
});
