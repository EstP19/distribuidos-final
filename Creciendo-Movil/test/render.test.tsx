import React from 'react';
import { Text, View } from 'react-native';
import { installFixedClock } from './fakes/clock';
import { setTestPlatform } from './fakes/platform';
import { renderMobile } from './render';

describe('Test Harness Utilities', () => {
  test('renderMobile renders UI elements correctly', async () => {
    const { getByText, getByRole } = await renderMobile(
      <View>
        <Text accessibilityRole="header">Test Header</Text>
      </View>
    );

    expect(getByText('Test Header')).toBeTruthy();
    expect(getByRole('header')).toBeTruthy();
  });

  test('setTestPlatform sets and restores platform', () => {
    const restoreIOS = setTestPlatform('ios');
    expect(require('react-native').Platform.OS).toBe('ios');
    restoreIOS();

    const restoreAndroid = setTestPlatform('android');
    expect(require('react-native').Platform.OS).toBe('android');
    restoreAndroid();
  });

  test('installFixedClock fixes Date.now and restores it', () => {
    const targetIso = '2026-08-16T12:00:00.000Z';
    const restoreClock = installFixedClock(targetIso);

    expect(Date.now()).toBe(new Date(targetIso).getTime());

    restoreClock();
    expect(Date.now()).not.toBe(new Date(targetIso).getTime());
  });
});
