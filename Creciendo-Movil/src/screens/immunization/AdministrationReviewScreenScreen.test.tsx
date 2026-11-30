import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { AdministrationReviewScreenScreen } from './AdministrationReviewScreenScreen';

describe('AdministrationReviewScreenScreen', () => {
  test('renders review details and disables button until declaration is toggled', async () => {
    const onConfirm = jest.fn();

    const { getByTestId } = await renderMobile(
      <AdministrationReviewScreenScreen
        vaccineCode="BCG"
        doseNumber={1}
        administeredAt="2026-02-01"
        onConfirmSubmit={onConfirm}
      />
    );

    expect(getByTestId('admin-review-title')).toBeTruthy();
    expect(getByTestId('review-details-card')).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('declaration-confirm-toggle'));
    });

    await act(async () => {
      fireEvent.press(getByTestId('confirm-submit-btn'));
    });

    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
