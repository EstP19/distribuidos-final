import React from 'react';
import * as Crypto from 'expo-crypto';
import { getActiveChild, getSupabaseClient } from '../../modules/platform/supabase-client';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Text, Button } from '../../ui';
import { ChildIdentityScreenScreen } from './ChildIdentityScreenScreen';
import { BirthDateScreenScreen } from './BirthDateScreenScreen';
import { ReferenceSexScreenScreen } from './ReferenceSexScreenScreen';
import { PrematurityQuestionScreenScreen } from './PrematurityQuestionScreenScreen';
import { GestationalAgeScreenScreen } from './GestationalAgeScreenScreen';
import { AllergiesScreenScreen } from './AllergiesScreenScreen';
import { CountryOfCareScreenScreen } from './CountryOfCareScreenScreen';
import { ReviewScreenScreen } from './ReviewScreenScreen';
import { AddSiblingFlow, type SiblingFlowStep, type SiblingDraftPayload, type SiblingCreatedResponse } from '../../modules/onboarding/add-sibling-flow';
import { CreciendoAddSiblingClient } from '../../modules/onboarding/add-sibling-client';
import { CreciendoChildContextClient } from '../../modules/dashboard/child-context-client';
import type { ChildItem } from '../dashboard/ChildSelectorScreenScreen';

const PHASE = {
  identity: { step: 1, progress: 20 },
  profile: { step: 2, progress: 40 },
  clinical: { step: 3, progress: 60 },
  context: { step: 4, progress: 80 },
  review: { step: 5, progress: 100 },
} as const;

export interface AddSiblingOnboardingScreenProps {
  existingChild: ChildItem;
  guardianId: string;
  onCompleted: (value: { childId: string; childName: string; birthDate: string; careSpaceId: string; careSpaceName: string; contextToken: string }) => void | Promise<void>;
  onCancel?: () => void;
}

export function AddSiblingOnboardingScreen({ existingChild, guardianId, onCompleted, onCancel }: AddSiblingOnboardingScreenProps) {
  const flow = React.useMemo(() => {
    const instance = new AddSiblingFlow({ guardianId, careSpaceId: existingChild.careSpaceId, activeChild: { childId: existingChild.childId, careSpaceId: existingChild.careSpaceId, displayName: existingChild.childFirstName } });
    instance.updateDraft({ countryOfCare: existingChild.countryOfCare, timezone: existingChild.timeZone });
    return instance;
  }, [existingChild, guardianId]);
  const [step, setStep] = React.useState<SiblingFlowStep>('child-identity');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [awaitingActivation, setAwaitingActivation] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string>();
  const siblingClient = React.useMemo(() => new CreciendoAddSiblingClient(), []);
  const contextClient = React.useMemo(() => new CreciendoChildContextClient(), []);
  const [idempotencyKey] = React.useState(() => `add-child-${Crypto.randomUUID()}`);
  const pendingActivation = React.useRef<{ operationId: string; response: SiblingCreatedResponse; draft: Readonly<SiblingDraftPayload> } | null>(null);
  const controller = React.useRef(new AbortController());
  const mounted = React.useRef(true);
  const submitting = React.useRef(false);

  React.useEffect(() => {
    mounted.current = true;
    controller.current = new AbortController();
    return () => { mounted.current = false; controller.current.abort(); contextClient.cleanup(); };
  }, [contextClient]);

  const next = React.useCallback((isPremature?: boolean) => {
    const result = flow.advance(isPremature);
    if ('step' in result) setStep(result.step);
  }, [flow]);
  const back = React.useCallback(() => {
    if (flow.getStatus() === 'failed') flow.retry();
    const previous = flow.goBack();
    setStep(previous);
  }, [flow]);

  const submit = React.useCallback(async () => {
    if (submitting.current) return;
    const current = () => mounted.current && !controller.current.signal.aborted
      && getSupabaseClient().getSession()?.guardianId === guardianId
      && getActiveChild()?.childId === existingChild.childId
      && getActiveChild()?.careSpaceId === existingChild.careSpaceId;
    if (!current()) { setErrorMessage('La sesión o el niño activo cambiaron. Vuelve a abrir el registro.'); return; }
    submitting.current = true;
    setIsSubmitting(true);
    setErrorMessage(undefined);
    let operationId: string | undefined;
    try {
      let pending = pendingActivation.current;
      if (!pending) {
        if (flow.getStatus() === 'failed') flow.retry();
        const started = flow.beginSubmission();
        if (started.status !== 'pending') {
          setErrorMessage('Completa los datos del perfil antes de guardar.');
          return;
        }
        operationId = started.operationId;
        const result = await siblingClient.create(started.draft, idempotencyKey, controller.current.signal);
        if (!current()) return;
        if (result.status !== 'success') {
          flow.failSubmission(started.operationId, result.code);
          setErrorMessage(result.message);
          return;
        }
        const resolved = flow.resolveSubmission(started.operationId, result.response);
        if (resolved.status !== 'awaiting_confirmation') {
          flow.failSubmission(started.operationId, 'SERVICE_UNAVAILABLE');
          setErrorMessage('No se pudo validar el perfil creado. Conservamos la solicitud para reintentar.');
          return;
        }
        pending = { operationId: started.operationId, response: result.response, draft: started.draft };
        pendingActivation.current = pending;
        setAwaitingActivation(true);
      }
      const context = await contextClient.acquireChildContext({ guardianId, careSpaceId: existingChild.careSpaceId, childId: pending.response.childId, signal: controller.current.signal });
      if (!current()) return;
      if (context.status !== 'success') {
        setErrorMessage('El perfil se guardó, pero no se pudo activar todavía. Vuelve a intentarlo.');
        return;
      }
      await onCompleted({ childId: pending.response.childId, childName: context.scope.childFirstName, birthDate: pending.draft.birthDate!, careSpaceId: existingChild.careSpaceId, careSpaceName: existingChild.careSpaceName, contextToken: context.contextToken });
      flow.confirmSwitch(pending.operationId, { childId: pending.response.childId, careSpaceId: existingChild.careSpaceId, displayName: context.scope.childFirstName });
      pendingActivation.current = null;
      if (mounted.current) setAwaitingActivation(false);
    } catch {
      if (operationId && !pendingActivation.current) flow.failSubmission(operationId, 'SERVICE_UNAVAILABLE');
      if (mounted.current) setErrorMessage(pendingActivation.current ? 'El perfil se guardó. No se pudo activar todavía; reintenta para abrirlo.' : 'No se pudo guardar el perfil. Conservamos los datos para reintentar.');
    } finally {
      submitting.current = false;
      if (mounted.current) setIsSubmitting(false);
    }
  }, [contextClient, existingChild, flow, guardianId, idempotencyKey, onCompleted, siblingClient]);

  const draft = flow.getDraft();
  if (!draft) return <View style={styles.loading}><Text accessibilityRole="alert">{errorMessage || 'El registro ya no está disponible. Vuelve a abrirlo.'}</Text><Button onPress={onCancel}>Volver</Button></View>;
  if (step === 'child-identity') return <ChildIdentityScreenScreen identityOnly step={PHASE.identity.step} progressPercent={PHASE.identity.progress} initialChildName={draft.childFirstName} initialFamilyNames={draft.familyNames} initialPreferredName={draft.preferredName} onSubmitChildIdentity={(value) => { flow.updateDraft({ childFirstName: value.givenNames, familyNames: value.familyNames || undefined, preferredName: value.preferredName || undefined }); }} onContinue={() => next()} onBack={onCancel} />;
  if (step === 'birth-date') return <BirthDateScreenScreen step={PHASE.profile.step} progressPercent={PHASE.profile.progress} initialBirthDate={draft.birthDate} initialTimeOfBirth={draft.timeOfBirth} initialBirthTimeZone={draft.birthTimeZone} fallbackBirthTimeZone={draft.timezone} initialBirthWeightGrams={draft.birthWeightGrams} initialBirthLengthCm={draft.birthLengthCm} initialBirthHeadCircumferenceCm={draft.birthHeadCircumferenceCm} onSubmitBirthMeasurements={(value) => flow.updateDraft({ birthLengthCm: value.birthLengthCm ?? undefined, birthHeadCircumferenceCm: value.birthHeadCircumferenceCm ?? undefined })} onSubmitBirthDate={(birthDate, timeOfBirth, birthTimeZone, birthWeightGrams) => flow.updateDraft({ birthDate, timeOfBirth: timeOfBirth || undefined, birthTimeZone: birthTimeZone || undefined, birthWeightGrams: birthWeightGrams ?? undefined })} onContinue={() => next()} onBack={back} />;
  if (step === 'reference-sex') return <ReferenceSexScreenScreen step={PHASE.profile.step} progressPercent={60} initialReferenceSex={draft.referenceSex} onSelectReferenceSex={(referenceSex) => flow.updateDraft({ referenceSex })} onContinue={() => next()} onBack={back} />;
  if (step === 'prematurity') return <PrematurityQuestionScreenScreen step={PHASE.clinical.step} progressPercent={65} initialAnswer={draft.isPremature ? 'yes' : 'no'} initialWeeks={draft.gestationalAgeWeeks} onSubmitClinicalDetails={(isPremature, weeks) => flow.updateDraft({ isPremature, gestationalAgeWeeks: weeks })} onContinue={() => next()} onBack={back} />;
  if (step === 'gestational-age') return <GestationalAgeScreenScreen step={PHASE.clinical.step} progressPercent={70} initialWeeks={draft.gestationalAgeWeeks} initialDays={draft.gestationalAgeDays} onSubmitGestationalAge={(weeks, days) => flow.updateDraft({ gestationalAgeWeeks: weeks ?? undefined, gestationalAgeDays: days ?? undefined })} onContinue={() => next()} onBack={back} />;
  if (step === 'allergies') return <AllergiesScreenScreen step={PHASE.clinical.step} progressPercent={75} initialSelectedIds={draft.allergies?.length ? draft.allergies as string[] : ['none']} onSubmitAllergies={(allergies) => flow.updateDraft({ allergies })} onContinue={() => next()} onBack={back} />;
  if (step === 'care-context') return <CountryOfCareScreenScreen step={PHASE.context.step} progressPercent={PHASE.context.progress} initialCountry={draft.countryOfCare} initialTimezone={draft.timezone || existingChild.timeZone} onSelectCountry={(countryOfCare) => flow.updateDraft({ countryOfCare })} onSelectTimezone={(timezone) => flow.updateDraft({ timezone })} onContinue={() => next()} onBack={back} />;
  return <ReviewScreenScreen step={PHASE.review.step} progressPercent={PHASE.review.progress} errorMessage={errorMessage} isSubmitting={isSubmitting} summary={{ childName: draft.childFirstName, familyNames: draft.familyNames, preferredName: draft.preferredName, birthDate: draft.birthDate, timeOfBirth: draft.timeOfBirth, birthTimeZone: draft.birthTimeZone, birthWeightGrams: draft.birthWeightGrams, birthLengthCm: draft.birthLengthCm, birthHeadCircumferenceCm: draft.birthHeadCircumferenceCm, referenceSex: draft.referenceSex, isPremature: draft.isPremature, gestationalAgeWeeks: draft.gestationalAgeWeeks, gestationalAgeDays: draft.gestationalAgeDays, allergies: draft.allergies as string[], country: draft.countryOfCare, timezone: draft.timezone, careSpaceName: existingChild.careSpaceName }} onConfirm={() => void submit()} onBack={awaitingActivation ? undefined : back} />;
}

export function AddSiblingLoadingScreen() { return <View style={styles.loading}><ActivityIndicator /><Text>Cargando el espacio de cuidado…</Text></View>; }
const styles = StyleSheet.create({ loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 } });
