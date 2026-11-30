import React, { useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { CreciendoChildContextClient } from '../dashboard/child-context-client';
import { CreciendoHttpClient } from '../platform/http-client';
import { getActiveChild, getSupabaseClient } from '../platform/supabase-client';
import { useCreciendoTheme } from '../../ui/semantic-theme';
import { parseLocalImmunizationProjection, type ImmunizationAdministrationAssessment } from './immunization-contracts';

const labels: Record<string, string> = {
  BCG: 'BCG', HEP_B: 'Hepatitis B', DIPHTHERIA: 'Difteria', TETANUS: 'Tétanos',
  PERTUSSIS: 'Tosferina', HIB: 'Hib', POLIO_IPV: 'Poliomielitis', ROTAVIRUS: 'Rotavirus',
  PNEUMOCOCCAL: 'Neumococo', INFLUENZA: 'Influenza', MEASLES: 'Sarampión',
  MUMPS: 'Parotiditis', RUBELLA: 'Rubéola', VARICELLA: 'Varicela',
};

export function LocalImmunizationProjection({ guardianId, childId, careSpaceId }: {
  guardianId: string; childId: string; careSpaceId: string;
}) {
  const theme = useCreciendoTheme();
  const [attempt, setAttempt] = useState(0);
  const [rows, setRows] = useState<readonly ImmunizationAdministrationAssessment[] | null>();
  useFocusEffect(React.useCallback(() => {
    const controller = new AbortController();
    const client = new CreciendoChildContextClient();
    setRows(undefined);
    void (async () => {
      try {
        const session = await getSupabaseClient().restoreSession();
        if (controller.signal.aborted) return;
        if (!session || session.guardianId !== guardianId) throw new Error('SESSION_UNAVAILABLE');
        const context = await client.acquireChildContext({ guardianId, childId, careSpaceId, signal: controller.signal });
        if (context.status !== 'success') throw new Error('CHILD_CONTEXT_UNAVAILABLE');
        const response = await new CreciendoHttpClient().get<unknown>('/creciendo/v1/immunization/status', {
          token: session.accessToken, headers: { 'X-Child-Context': context.contextToken }, signal: controller.signal,
        });
        if (!controller.signal.aborted && getSupabaseClient().getSession()?.guardianId === guardianId && getActiveChild()?.childId === childId) {
          setRows(parseLocalImmunizationProjection(response, childId, careSpaceId));
        }
      } catch {
        if (!controller.signal.aborted) setRows(null);
      }
    })();
    return () => {
      controller.abort();
      client.cleanup();
    };
  }, [guardianId, childId, careSpaceId, attempt]));

  const upcoming = rows?.filter(row => row.status === 'upcoming' && row.dueFrom)
    .sort((left, right) => left.dueFrom!.localeCompare(right.dueFrom!)) ?? [];
  return (
    <View testID="local-immunization-projection" style={{ padding: 16, gap: 8, marginBottom: 16, borderRadius: 16, borderWidth: 1, borderColor: theme.cardBorder, backgroundColor: theme.surface }}>
      <Text accessibilityRole="header" style={{ color: theme.textPrimary, fontWeight: '700', fontSize: 17 }}>Proyección de vacunas · Demo</Text>
      {rows === undefined ? <Text style={{ color: theme.textMuted }}>Consultando el esquema…</Text> :
        rows === null ? <>
          <Text style={{ color: theme.textMuted }}>La proyección no está disponible.</Text>
          <Pressable accessibilityRole="button" onPress={() => setAttempt(value => value + 1)} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ color: theme.actionPrimary }}>Reintentar proyección</Text></Pressable>
        </> : <>
          <Text style={{ color: theme.textMuted }}>Comparación por edad del PAI colombiano con el perfil sintético.</Text>
          {upcoming.length === 0 ? <Text style={{ color: theme.textPrimary }}>Sin fechas próximas en el paquete de la demo.</Text> : upcoming.slice(0, 6).map(row => (
            <Text key={row.ruleCode} style={{ color: theme.textPrimary }}>{labels[row.seriesCode] ?? row.seriesCode} · {row.dueFrom!.split('-').reverse().join('/')}</Text>
          ))}
        </>}
    </View>
  );
}
