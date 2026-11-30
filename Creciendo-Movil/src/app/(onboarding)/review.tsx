import { AppAlert } from '@/ui/app-dialog-store';
import React, { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { ReviewScreenScreen } from '../../screens/onboarding/ReviewScreenScreen';
import { submitOnboarding } from '../../modules/onboarding/onboarding-submit';
import { getOnboardingDraft, resetOnboardingDraft } from '../../modules/onboarding/onboarding-draft-store';
import { getActiveChild } from '../../modules/platform/supabase-client';
import { useActiveChild } from '../../context/ActiveChildContext';

export default function ReviewRoute() {
  const router = useRouter();
  const { refreshChildren } = useActiveChild();
  const [draft, setDraft] = useState(() => getOnboardingDraft());
  const [isSubmitting, setIsSubmitting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const current = getOnboardingDraft();
      setDraft(current);
      if (!current.childName?.trim() || !current.birthDate) {
        if (getActiveChild()) {
          if (router.canGoBack()) router.dismissAll();
          router.replace('/(app)/(tabs)');
        } else router.replace('/(onboarding)/country-of-care');
      }
    }, [router]),
  );

  if (!draft.childName?.trim() || !draft.birthDate) return null;

  const countryDisplay =
    draft.country === 'CO'
      ? 'Colombia (CO)'
      : draft.country === 'US'
      ? 'Estados Unidos (US)'
      : draft.country || 'No especificado';

  const summary = {
    country: countryDisplay,
    timezone: draft.timezone || 'America/Bogota',
    careSpaceName: draft.careSpaceName || 'Espacio Familiar',
    childName: draft.childName || 'Hijo/a',
    familyNames: draft.familyNames || 'No indicados',
    preferredName: draft.preferredName || 'No indicado',
    birthDate: draft.birthDate || 'No indicada',
    timeOfBirth: draft.timeOfBirth || 'No indicada',
    birthTimeZone: draft.birthTimeZone || (draft.timeOfBirth ? draft.timezone : '') || 'No indicada',
    birthWeightGrams: draft.birthWeightGrams ?? null,
    birthLengthCm: draft.birthLengthCm ?? null,
    birthHeadCircumferenceCm: draft.birthHeadCircumferenceCm ?? null,
    referenceSex:
      draft.referenceSex === 'female'
        ? 'Niña (Femenino)'
        : draft.referenceSex === 'male'
        ? 'Niño (Masculino)'
        : 'No indicado',
    isPremature: draft.isPremature,
    gestationalAgeWeeks: draft.gestationalAgeWeeks,
    gestationalAgeDays: draft.gestationalAgeDays ?? null,
    allergies: draft.allergies.length > 0 ? draft.allergies : ['Ninguna alergia registrada'],
    guardianRelationship: draft.relationshipToChild || 'Tutor/a Principal',
  };

  return (
    <ReviewScreenScreen
      summary={summary}
      isSubmitting={isSubmitting}
      onConfirm={async () => {
        setIsSubmitting(true);
          try {
            const result = await submitOnboarding({
                draftPayload: getOnboardingDraft(),
              });
          if (result.status === 'created') {
            await refreshChildren(result.childId);
            resetOnboardingDraft();
            router.push('/(onboarding)/complete' as any);
              } else {
            const requestId = 'requestId' in result && result.requestId ? `\nReferencia: ${result.requestId}` : '';
            AppAlert.alert('No se pudo guardar', `${result.message}\nCódigo: ${result.code}${requestId}`);
              }
        } catch {
          AppAlert.alert('No se pudo completar el registro', 'Conservamos los datos para reintentar.');
        } finally {
          setIsSubmitting(false);
        }
      }}
      onEditStep={(step) => router.push(`/(onboarding)/${step}` as any)}
      onBack={() => router.back()}
    />
  );
}


