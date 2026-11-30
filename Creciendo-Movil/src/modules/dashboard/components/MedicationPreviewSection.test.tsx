import React from 'react';
import { fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../../test/render';
import { MedicationPreviewSection } from './MedicationPreviewSection';

describe('MedicationPreviewSection Component', () => {
  test('renders active medications count and next dose time', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <MedicationPreviewSection
        medicationData={{
          activeMedicationsCount: 1,
          nextDoseTime: '20:00',
        }}
      />
    );

    expect(getByTestId('medication-preview-section')).toBeTruthy();
    expect(getByText(/Planes activos registrados: 1/)).toBeTruthy();
    expect(getByText(/Próxima toma programada: 20:00/)).toBeTruthy();
  });

  test('triggers onViewMedications when button is pressed', async () => {
    const onViewMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <MedicationPreviewSection onViewMedications={onViewMock} />
    );

    fireEvent.press(getByTestId('view-medications-button'));

    expect(onViewMock).toHaveBeenCalledTimes(1);
  });
});
