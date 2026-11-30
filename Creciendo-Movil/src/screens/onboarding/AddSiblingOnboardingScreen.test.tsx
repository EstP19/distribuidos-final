import React from 'react';
import { Pressable, Text } from 'react-native';
import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { AddSiblingOnboardingScreen } from './AddSiblingOnboardingScreen';

const mockCreate = jest.fn();
jest.mock('expo-crypto', () => ({ randomUUID: () => '44444444-4444-4444-8444-444444444444' }));
const mockAcquire = jest.fn();
let mockGuardian = 'fixture-guardian';
const mockChild = { childId: '11111111-1111-4111-8111-111111111111', careSpaceId: '22222222-2222-4222-8222-222222222222' };
const mockReceipt = { contractVersion: 'add-child.v1', status: 'created', careSpaceId: mockChild.careSpaceId, childId: '33333333-3333-4333-8333-333333333333', resourceVersion: 1 };
const mockContext = { status: 'success', contextToken: 'fixture-context', scope: { childFirstName: 'Fixture' } };

function mockStep(next: () => void) { return <Pressable testID="step-next" onPress={next}><Text>Continue fixture</Text></Pressable>; }
jest.mock('../../modules/platform/supabase-client', () => ({ getSupabaseClient: () => ({ getSession: () => ({ guardianId: mockGuardian }) }), getActiveChild: () => mockChild }));
jest.mock('../../modules/onboarding/add-sibling-client', () => ({ CreciendoAddSiblingClient: jest.fn().mockImplementation(() => ({ create: (...args: unknown[]) => mockCreate(...args) })) }));
jest.mock('../../modules/dashboard/child-context-client', () => ({ CreciendoChildContextClient: jest.fn().mockImplementation(() => ({ acquireChildContext: (...args: unknown[]) => mockAcquire(...args), cleanup: jest.fn() })) }));
jest.mock('./ChildIdentityScreenScreen', () => ({ ChildIdentityScreenScreen: (p: any) => mockStep(() => { p.onSubmitChildIdentity({ givenNames: 'Fixture' }); p.onContinue(); }) }));
jest.mock('./BirthDateScreenScreen', () => ({ BirthDateScreenScreen: (p: any) => mockStep(() => { p.onSubmitBirthDate('2025-01-01', undefined, undefined, 3300); p.onContinue(); }) }));
jest.mock('./ReferenceSexScreenScreen', () => ({ ReferenceSexScreenScreen: (p: any) => mockStep(() => { p.onSelectReferenceSex('female'); p.onContinue(); }) }));
jest.mock('./PrematurityQuestionScreenScreen', () => ({ PrematurityQuestionScreenScreen: (p: any) => mockStep(() => { p.onSubmitClinicalDetails(false); p.onContinue(); }) }));
jest.mock('./AllergiesScreenScreen', () => ({ AllergiesScreenScreen: (p: any) => mockStep(() => { p.onSubmitAllergies([]); p.onContinue(); }) }));
jest.mock('./CountryOfCareScreenScreen', () => ({ CountryOfCareScreenScreen: (p: any) => mockStep(p.onContinue) }));
jest.mock('./ReviewScreenScreen', () => {
  const { Pressable: MockPressable, Text: MockText } = jest.requireActual('react-native');
  return { ReviewScreenScreen: (p: any) => <><MockPressable testID="confirm" onPress={p.onConfirm}><MockText>Save fixture</MockText></MockPressable><MockText>{p.errorMessage || ''}</MockText></> };
});

beforeEach(() => {
  mockGuardian = 'fixture-guardian';
  mockCreate.mockReset().mockResolvedValue({ status: 'success', response: mockReceipt });
  mockAcquire.mockReset().mockResolvedValue(mockContext);
});

async function reachReview(onCompleted = jest.fn()) {
  const view = await renderMobile(<AddSiblingOnboardingScreen guardianId="fixture-guardian" existingChild={{ ...mockChild, childFirstName: 'Existing fixture', birthDate: '2024-01-01', careSpaceName: 'Fixture family', countryOfCare: 'CO', timeZone: 'America/Bogota' }} onCompleted={onCompleted} />);
  for (let i = 0; i < 6; i++) await fireEvent.press(view.getByTestId('step-next'));
  return { view, onCompleted };
}

test('creates and activates only a backend-confirmed child', async () => {
  const { view, onCompleted } = await reachReview();
  await fireEvent.press(view.getByTestId('confirm'));
  await waitFor(() => expect(onCompleted).toHaveBeenCalledWith(expect.objectContaining({ childId: mockReceipt.childId, contextToken: 'fixture-context' })));
  expect(mockCreate).toHaveBeenCalledTimes(1);
  expect(mockCreate.mock.calls[0][1]).toMatch(/^add-child-[0-9a-f-]+$/u);
});

test('retries activation without creating another child after context acquisition fails', async () => {
  mockAcquire.mockResolvedValueOnce({ status: 'error', code: 'NETWORK_ERROR' });
  const { view, onCompleted } = await reachReview();
  await fireEvent.press(view.getByTestId('confirm'));
  await waitFor(() => expect(view.getByText('El perfil se guardó, pero no se pudo activar todavía. Vuelve a intentarlo.')).toBeTruthy());
  expect(onCompleted).not.toHaveBeenCalled();
  await fireEvent.press(view.getByTestId('confirm'));
  await waitFor(() => expect(onCompleted).toHaveBeenCalledTimes(1));
  expect(mockCreate).toHaveBeenCalledTimes(1);
  expect(mockAcquire).toHaveBeenCalledTimes(2);
});

test('retries a failed create with the same operation key and retained draft', async () => {
  mockCreate.mockResolvedValueOnce({ status: 'error', code: 'NETWORK_ERROR', message: 'Fixture retry' });
  const { view, onCompleted } = await reachReview();
  await fireEvent.press(view.getByTestId('confirm'));
  await waitFor(() => expect(view.getByText('Fixture retry')).toBeTruthy());
  await fireEvent.press(view.getByTestId('confirm'));
  await waitFor(() => expect(onCompleted).toHaveBeenCalledTimes(1));
  expect(mockCreate.mock.calls[1][1]).toBe(mockCreate.mock.calls[0][1]);
  expect(mockCreate.mock.calls[1][0].childFirstName).toBe('Fixture');
});

test('does not activate a late create after the guardian changes', async () => {
  let resolve!: (value: unknown) => void;
  mockCreate.mockReturnValueOnce(new Promise((done) => { resolve = done; }));
  const { view, onCompleted } = await reachReview();
  await fireEvent.press(view.getByTestId('confirm'));
  mockGuardian = 'another-guardian';
  await act(async () => { resolve({ status: 'success', response: mockReceipt }); await Promise.resolve(); });
  expect(mockAcquire).not.toHaveBeenCalled();
  expect(onCompleted).not.toHaveBeenCalled();
});

test('a permission failure has a visible safe state without activating or crashing', async () => {
  mockCreate.mockResolvedValueOnce({ status: 'error', code: 'FORBIDDEN', message: 'Fixture permission denied' });
  const { view, onCompleted } = await reachReview();
  await fireEvent.press(view.getByTestId('confirm'));
  await waitFor(() => expect(view.getByText('Fixture permission denied')).toBeTruthy());
  expect(onCompleted).not.toHaveBeenCalled();
});

test('double action sends one create and unmount cancels its activation', async () => {
  let resolve!: (value: unknown) => void;
  mockCreate.mockReturnValueOnce(new Promise((done) => { resolve = done; }));
  const { view, onCompleted } = await reachReview();
  await fireEvent.press(view.getByTestId('confirm'));
  await fireEvent.press(view.getByTestId('confirm'));
  expect(mockCreate).toHaveBeenCalledTimes(1);
  const signal = mockCreate.mock.calls[0][2] as AbortSignal;
  await view.unmount();
  expect(signal.aborted).toBe(true);
  await act(async () => { resolve({ status: 'success', response: mockReceipt }); await Promise.resolve(); });
  expect(mockAcquire).not.toHaveBeenCalled();
  expect(onCompleted).not.toHaveBeenCalled();
});
