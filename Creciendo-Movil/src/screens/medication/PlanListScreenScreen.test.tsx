import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { MedicationPlan } from '../../modules/medication/medication-contracts';
import { PlanListScreenScreen } from './PlanListScreenScreen';

const samplePlan: MedicationPlan = {
  id: 'p_1',
  childId: 'ch_1',
  careSpaceId: 'cs_1',
  medicineName: 'Amoxicilina 250mg',
  declaredQuantity: 5,
  quantityUnit: 'ml',
  route: 'ORAL',
  frequencyType: 'EVERY_N_HOURS',
  everyNHours: 8,
  startDate: '2026-03-01T00:00:00Z',
  timezone: 'America/Bogota',
  provenance: 'PRESCRIPTION_TRANSCRIPTION',
  planState: 'ACTIVE',
  validationCode: 'VALID',
  createdAt: '2026-03-01T00:00:00Z',
};

describe('PlanListScreenScreen', () => {
  test('renders empty state when plans list is empty', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <PlanListScreenScreen
        plans={[]}
        onSelectPlan={jest.fn()}
        onNewPlan={jest.fn()}
        onAdherenceSchedule={jest.fn()}
      />
    );

    expect(getByTestId('empty-plans-card')).toBeTruthy();
    expect(getByText('Sin Medicamentos Activos')).toBeTruthy();
  });

  test('renders plan cards and handles press callbacks', async () => {
    const onSelectPlan = jest.fn();
    const onNewPlan = jest.fn();
    const onAdherenceSchedule = jest.fn();

    const { getByTestId, getByText } = await renderMobile(
      <PlanListScreenScreen
        plans={[samplePlan]}
        onSelectPlan={onSelectPlan}
        onNewPlan={onNewPlan}
        onAdherenceSchedule={onAdherenceSchedule}
      />
    );

    expect(getByText('Amoxicilina 250mg')).toBeTruthy();
    expect(getByTestId('plan-card-p_1')).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('plan-card-p_1'));
    });
    expect(onSelectPlan).toHaveBeenCalledWith(samplePlan);

    await act(async () => {
      fireEvent.press(getByTestId('new-plan-btn'));
    });
    expect(onNewPlan).toHaveBeenCalled();

    await act(async () => {
      fireEvent.press(getByTestId('adherence-schedule-btn'));
    });
    expect(onAdherenceSchedule).toHaveBeenCalled();
  });
});
