import React from 'react';
import { renderMobile } from '@test/render';
import { ChatSafetyBoundary } from './ChatSafetyBoundary';

describe('ChatSafetyBoundary (CR-13-34)', () => {
  test('renders disclaimer banner by default', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <ChatSafetyBoundary>
        <React.Fragment />
      </ChatSafetyBoundary>
    );

    expect(getByTestId('chat-safety-boundary')).toBeTruthy();
    expect(getByText(/Orientación educativa. No sustituye la consulta médica./i)).toBeTruthy();
  });

  test('renders emergency interruption banner when isEmergency is true', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <ChatSafetyBoundary isEmergency={true} emergencyMessage="Acuda de inmediato a urgencias.">
        <React.Fragment />
      </ChatSafetyBoundary>
    );

    expect(getByTestId('chat-safety-emergency-banner')).toBeTruthy();
    expect(getByText(/Acuda de inmediato a urgencias./i)).toBeTruthy();
  });
});
