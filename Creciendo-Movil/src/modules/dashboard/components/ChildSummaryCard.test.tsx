import React from 'react';
import { fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../../test/render';
import { ChildSummaryCard } from './ChildSummaryCard';

describe('ChildSummaryCard Component', () => {
  test('renders child name, ageMonths, and countryOfCare', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <ChildSummaryCard childName="Sofia" ageMonths={18} birthDate="2024-01-01" countryOfCare="CO" />
    );

    expect(getByTestId('child-summary-card')).toBeTruthy();
    expect(getByText('Sofia')).toBeTruthy();
    expect(getByText(/18 meses/)).toBeTruthy();
    expect(getByText('Colombia')).toBeTruthy();
  });

  test('triggers onEditProfile when edit button is pressed', async () => {
    const onEditMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <ChildSummaryCard childName="Sofia" birthDate="2024-01-01" countryOfCare="CO" onEditProfile={onEditMock} />
    );

    fireEvent.press(getByTestId('edit-profile-button'));

    expect(onEditMock).toHaveBeenCalledTimes(1);
  });
});
