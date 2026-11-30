import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { MedicationPlanDraft } from '../../modules/medication/plan-flow';
import { PlanReviewScreenScreen } from './PlanReviewScreenScreen';

const sampleDraft: MedicationPlanDraft = {
  childId: 'ch_1',
  careSpaceId: 'cs_1',
  provenance: 'PRESCRIPTION_TRANSCRIPTION',
  medicineName: 'Amoxicilina 250mg/5ml',
  declaredQuantity: 5,
  quantityUnit: 'ml',
  route: 'ORAL',
  frequencyType: 'EVERY_N_HOURS',
  everyNHours: 8,
  startDate: '2026-03-01T00:00:00Z',
  timezone: 'America/Bogota',
};

describe('PlanReviewScreenScreen', () => {
  test('disables activation button until guardian confirms checkbox', async () => {
    const onConfirmPlan = jest.fn();
    const { getByTestId } = await renderMobile(
      <PlanReviewScreenScreen draft={sampleDraft} onConfirmPlan={onConfirmPlan} />
    );

    const btn = getByTestId('confirm-plan-btn');
    expect(btn.props.accessibilityState?.disabled).toBe(true);
  });

  test('enables activation button after guardian confirmation and submits', async () => {
    const onConfirmPlan = jest.fn();
    const onBack = jest.fn();

    const { getByTestId } = await renderMobile(
      <PlanReviewScreenScreen
        draft={sampleDraft}
        onConfirmPlan={onConfirmPlan}
        onBack={onBack}
      />
    );

    await act(async () => {
      fireEvent.press(getByTestId('guardian-confirmation-checkbox'));
    });

    const btn = getByTestId('confirm-plan-btn');
    expect(btn.props.accessibilityState?.disabled).toBeFalsy();

    await act(async () => {
      fireEvent.press(btn);
    });

    expect(onConfirmPlan).toHaveBeenCalled();

    await act(async () => {
      fireEvent.press(getByTestId('back-btn'));
    });
    expect(onBack).toHaveBeenCalled();
  });
});
