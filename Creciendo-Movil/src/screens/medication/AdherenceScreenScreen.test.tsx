import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { MedicationIntakeRecord, MedicationPlan } from '../../modules/medication/medication-contracts';
import { AdherenceScreenScreen } from './AdherenceScreenScreen';

const samplePlan: MedicationPlan = {
  id: 'plan_100',
  childId: 'ch_1',
  careSpaceId: 'cs_1',
  planState: 'ACTIVE',
  validationCode: 'VALID',
  provenance: 'PRESCRIPTION_TRANSCRIPTION',
  medicineName: 'Acetaminofén 120mg/5ml',
  declaredQuantity: 5,
  quantityUnit: 'ml',
  route: 'ORAL',
  frequencyType: 'EVERY_N_HOURS',
  everyNHours: 8,
  startDate: '2026-03-01T00:00:00Z',
  timezone: 'America/Bogota',
  createdAt: '2026-03-01T00:00:00Z',
};

const sampleRecord: MedicationIntakeRecord = {
  id: 'rec_1',
  planId: 'plan_100',
  childId: 'ch_1',
  scheduledAt: '2026-03-01T08:00:00Z',
  status: 'PENDING',
};

describe('AdherenceScreenScreen', () => {
  test('renders empty state when no records exist', async () => {
    const onNewPlan = jest.fn();
    const { getByTestId, getByText } = await renderMobile(
      <AdherenceScreenScreen
        plans={[]}
        records={[]}
        onMarkTaken={jest.fn()}
        onOmit={jest.fn()}
        onPostpone={jest.fn()}
        onNewPlan={onNewPlan}
      />
    );

    expect(getByTestId('adherence-screen-empty')).toBeTruthy();
    expect(getByText(/No hay tomas de medicamento/)).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('add-plan-btn'));
    });
    expect(onNewPlan).toHaveBeenCalled();
  });

  test('renders intake records and triggers status actions', async () => {
    const onMarkTaken = jest.fn();
    const onOmit = jest.fn();
    const onPostpone = jest.fn();

    const { getByTestId, getByText } = await renderMobile(
      <AdherenceScreenScreen
        plans={[samplePlan]}
        records={[sampleRecord]}
        onMarkTaken={onMarkTaken}
        onOmit={onOmit}
        onPostpone={onPostpone}
        hasPendingSync={true}
      />
    );

    expect(getByTestId('adherence-screen')).toBeTruthy();
    expect(getByTestId('pending-sync-banner')).toBeTruthy();
    expect(getByText('Acetaminofén 120mg/5ml')).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('mark-taken-rec_1'));
    });
    expect(onMarkTaken).toHaveBeenCalledWith('rec_1');

    await act(async () => {
      fireEvent.press(getByTestId('postpone-rec_1'));
    });
    expect(onPostpone).toHaveBeenCalledWith('rec_1');

    await act(async () => {
      fireEvent.press(getByTestId('omit-rec_1'));
    });
    expect(onOmit).toHaveBeenCalledWith('rec_1');
  });
});
