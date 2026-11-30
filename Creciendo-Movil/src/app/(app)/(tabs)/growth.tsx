import React, { useCallback, useRef, useEffect } from 'react';
import { View, Text } from 'react-native';
import { useFocusEffect, useIsFocused } from 'expo-router';
import * as Crypto from 'expo-crypto';
import { ExactGrowthScreen, type ExactGrowthScreenProps } from '../../../screens/growth/ExactGrowthScreen';
import { growthStore, useGrowthMeasurementsState } from '../../../modules/growth/growth-store';
import { getActiveChild, getSupabaseClient } from '../../../modules/platform/supabase-client';
import { useActiveChild } from '../../../context/ActiveChildContext';
import { useCreciendoTheme } from '../../../ui/semantic-theme';

export default function GrowthTabRoute(): React.JSX.Element {
  const theme = useCreciendoTheme();
  const isFocused = useIsFocused();
  const { activeChild } = useActiveChild();
  const state = useGrowthMeasurementsState();
  const guardianId = getSupabaseClient().getSession()?.guardianId;
  const childId = activeChild?.id;
  const careSpaceId = activeChild?.careSpaceId;
  const key = `${guardianId ?? ''}|${careSpaceId ?? ''}|${childId ?? ''}|anthropometry.v1`;
  // Preserve operation keys when retrying a partially saved form.
  const pendingKeys = useRef(new Map<string, string>());
  useEffect(() => { pendingKeys.current.clear(); }, [key]);
  useFocusEffect(useCallback(() => {
    if (guardianId && childId && careSpaceId) void growthStore.loadFromSupabase();
  }, [guardianId, childId, careSpaceId]));
  const save = useCallback<NonNullable<ExactGrowthScreenProps['onSaveMeasurement']>>(async (data) => {
    if (!childId || !careSpaceId || !guardianId) throw new Error('Selecciona un menor para registrar mediciones.');
    const entries = [
      { measurementType: 'WEIGHT' as const, value: data.weight, unit: 'kg' as const },
      { measurementType: 'LENGTH_HEIGHT' as const, value: data.height, unit: 'cm' as const },
      { measurementType: 'HEAD_CIRCUMFERENCE' as const, value: data.headCircumference, unit: 'cm' as const },
    ].filter((entry) => entry.value !== undefined);
    for (const entry of entries) {
      const current = getActiveChild();
      if (getSupabaseClient().getSession()?.guardianId !== guardianId || current?.childId !== childId || current.careSpaceId !== careSpaceId) throw new Error('El menor activo cambió. Abre de nuevo el registro.');
      const fingerprint = JSON.stringify([key, entry.measurementType, entry.value, data.measuredAt]);
      let idempotencyKey = pendingKeys.current.get(fingerprint);
      if (!idempotencyKey) {
        idempotencyKey = Crypto.randomUUID();
        pendingKeys.current.set(fingerprint, idempotencyKey);
      }
      await growthStore.addMeasurement({ childId, careSpaceId, ...entry, value: entry.value!, measuredAt: data.measuredAt, idempotencyKey });
    }
    pendingKeys.current.clear();
    await growthStore.loadFromSupabase(true);
  }, [key, childId, careSpaceId, guardianId]);
  if (!activeChild || !guardianId || !careSpaceId) {
    return <View style={{ flex: 1, backgroundColor: theme.background, justifyContent: 'center', padding: 24 }}><Text style={{ color: theme.textPrimary }}>Selecciona un menor para ver sus mediciones.</Text></View>;
  }
  const measurements = state.scopeKey === key ? state.measurements.filter((measurement) => measurement.childId === childId && measurement.careSpaceId === careSpaceId) : [];
  const summary = state.summary.scopeKey === key ? state.summary : { status: state.status === 'loading' ? 'loading' as const : state.status === 'error' ? 'error' as const : 'unavailable' as const, points: [], errorCode: state.errorCode };
  const registeredBirth = state.scopeKey === key && state.status === 'ready' && !state.errorCode ? {
    birthDate: activeChild.birthDate,
    birthWeightGrams: activeChild.birthWeightGrams,
    birthLengthCm: activeChild.birthLengthCm,
    headCircumferenceCm: activeChild.headCircumferenceCm,
  } : undefined;
  return <ExactGrowthScreen key={key} isFocused={isFocused} childName={activeChild.firstName} measurements={measurements} registeredBirth={registeredBirth} summary={summary} loadError={state.errorCode} isLoading={state.status === 'loading'} onSaveMeasurement={save} onRetry={() => { void growthStore.loadFromSupabase(true); }} />;
}
