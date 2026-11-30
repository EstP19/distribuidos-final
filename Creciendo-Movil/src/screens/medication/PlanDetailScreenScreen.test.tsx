import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { MedicationPlan } from '../../modules/medication/medication-contracts';
import { PlanDetailScreenScreen } from './PlanDetailScreenScreen';

const samplePlan: MedicationPlan = {
  id: 'p_100',
  childId: 'ch_1',
  careSpaceId: 'cs_1',
  medicineName: 'Ibuprofeno Jarabe',
  activeIngredient: 'Ibuprofeno',
  concentration: '100mg/5ml',
  declaredQuantity: 4,
  quantityUnit: 'ml',
  route: 'ORAL',
  frequencyType: 'EVERY_N_HOURS',
  everyNHours: 6,
  startDate: '2026-03-01T00:00:00Z',
  timezone: 'America/Bogota',
  provenance: 'PRESCRIPTION_TRANSCRIPTION',
  planState: 'ACTIVE',
  validationCode: 'VALID',
  instructions: 'Tomar con alimento',
  createdAt: '2026-03-01T00:00:00Z',
};

describe('PlanDetailScreenScreen', () => {
  test('renders plan details, instructions, and safety disclaimer', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <PlanDetailScreenScreen plan={samplePlan} />
    );

    expect(getByTestId('plan-detail-screen')).toBeTruthy();
    expect(getByText('Ibuprofeno Jarabe')).toBeTruthy();
    expect(getByText('Tomar con alimento')).toBeTruthy();
    expect(getByText(/Nota de seguridad/)).toBeTruthy();
  });

  test('triggers action callbacks', async () => {
    const onEditPlan = jest.fn();
    const onSuspendPlan = jest.fn();
    const onViewProvenance = jest.fn();

    const { getByTestId } = await renderMobile(
      <PlanDetailScreenScreen
        plan={samplePlan}
        onEditPlan={onEditPlan}
        onSuspendPlan={onSuspendPlan}
        onViewProvenance={onViewProvenance}
      />
    );

    await act(async () => {
      fireEvent.press(getByTestId('edit-plan-btn'));
    });
    expect(onEditPlan).toHaveBeenCalled();

    await act(async () => {
      fireEvent.press(getByTestId('suspend-plan-btn'));
    });
    expect(onSuspendPlan).toHaveBeenCalled();

    await act(async () => {
      fireEvent.press(getByTestId('provenance-btn'));
    });
    expect(onViewProvenance).toHaveBeenCalled();
  });
});
