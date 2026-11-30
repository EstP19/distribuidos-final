import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Button, Card, CardContent, Input, Text, useCreciendoTheme, View } from '../../ui';

export const EDIT_CHILD_CONTRACT_VERSION = 'child-profile-edit.v1' as const;

export interface EditableChildProfile {
  readonly childId: string;
  readonly childName: string;
  readonly familyNames?: string;
  readonly preferredName?: string;
  readonly birthDate: string;
  readonly referenceSex: 'male' | 'female';
  readonly allergies?: readonly string[];
}

export interface EditChildScope {
  readonly guardianId?: string;
  readonly careSpaceId: string;
  readonly childId: string;
}

export interface EditChildSubmission extends EditableChildProfile {
  readonly contractVersion: typeof EDIT_CHILD_CONTRACT_VERSION;
  readonly careSpaceId: string;
  readonly guardianId?: string;
}

export type EditChildSaveErrorCode =
  | 'INVALID_PROFILE'
  | 'UNAUTHORIZED'
  | 'REVOKED'
  | 'NETWORK_ERROR'
  | 'OFFLINE'
  | 'STALE_RESULT'
  | 'PERMANENT_FAILURE'
  | 'SERVICE_UNAVAILABLE';

export type EditChildSaveResult =
  | { readonly status: 'saved' }
  | { readonly status: 'error'; readonly code: EditChildSaveErrorCode };

export type EditChildLoadState = 'ready' | 'loading' | 'empty' | 'error';

export interface EditChildScreenScreenProps {
  readonly initialProfile?: EditableChildProfile;
  readonly scope?: EditChildScope;
  readonly loadState?: EditChildLoadState;
  readonly errorMessage?: string;
  readonly onRetry?: () => void;
  readonly onSaveProfile?: (
    profile: Readonly<EditChildSubmission>,
  ) => Promise<EditChildSaveResult | void> | EditChildSaveResult | void;
  readonly onCancel?: () => void;
  readonly isSaving?: boolean;
}

const DEFAULT_PROFILE: EditableChildProfile = {
  childId: '',
  childName: 'Hijo/a',
  birthDate: '',
  referenceSex: 'male',
  allergies: [],
};

function normalizeAllergies(value: readonly string[] | undefined): readonly string[] {
  return (value ?? []).map((item) => item.trim()).filter(Boolean);
}

function messageForError(code: EditChildSaveErrorCode): string {
  switch (code) {
    case 'INVALID_PROFILE':
      return 'Revisa la información editable del perfil.';
    case 'UNAUTHORIZED':
    case 'REVOKED':
      return 'Este perfil ya no está disponible en el espacio activo.';
    case 'NETWORK_ERROR':
    case 'OFFLINE':
      return 'No se pudo actualizar el perfil. Intenta nuevamente.';
    case 'STALE_RESULT':
      return 'La solicitud ya no es válida. Revisa el perfil e inténtalo de nuevo.';
    case 'PERMANENT_FAILURE':
      return 'No se puede actualizar este perfil con la información actual.';
    case 'SERVICE_UNAVAILABLE':
      return 'No se pudo actualizar el perfil. Intenta nuevamente.';
  }
}

function profileIsInScope(profile: EditableChildProfile, scope: EditChildScope | undefined): boolean {
  return !scope || (scope.childId === profile.childId && scope.careSpaceId.trim().length > 0);
}

function validEditableDraft(name: string, familyNames: string, preferredName: string, allergies: string): boolean {
  return (
    name.trim().length > 0 &&
    name.trim().length <= 160 &&
    familyNames.trim().length <= 160 &&
    preferredName.trim().length <= 160 &&
    allergies.length <= 1_000
  );
}

export const EditChildScreenScreen: React.FC<EditChildScreenScreenProps> = ({
  initialProfile = DEFAULT_PROFILE,
  scope,
  loadState = 'ready',
  errorMessage,
  onRetry,
  onSaveProfile,
  onCancel,
  isSaving = false,
}) => {
  const theme = useCreciendoTheme();
  const [name, setName] = useState(initialProfile.childName);
  const [familyNames, setFamilyNames] = useState(initialProfile.familyNames ?? '');
  const [preferredName, setPreferredName] = useState(initialProfile.preferredName ?? '');
  const [allergies, setAllergies] = useState(normalizeAllergies(initialProfile.allergies));
  const [isConfirming, setIsConfirming] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const scopeIsValid = profileIsInScope(initialProfile, scope);
  const busy = isSaving || isSubmitting;
  const allergyText = useMemo(() => allergies.join(', '), [allergies]);

  const editableDraftIsValid = validEditableDraft(name, familyNames, preferredName, allergyText);

  const handleReview = () => {
    if (!scopeIsValid) {
      setSaveError(messageForError('UNAUTHORIZED'));
      return;
    }
    if (!editableDraftIsValid) {
      setSaveError(messageForError('INVALID_PROFILE'));
      return;
    }
    setSaveError(null);
    setIsConfirming(true);
  };

  const handleConfirm = () => {
    if (busy || !scopeIsValid || !editableDraftIsValid) return;
    setIsSubmitting(true);
    setSaveError(null);

    const submission: EditChildSubmission = Object.freeze({
      contractVersion: EDIT_CHILD_CONTRACT_VERSION,
      childId: initialProfile.childId,
      childName: name.trim(),
      familyNames: familyNames.trim(),
      preferredName: preferredName.trim(),
      birthDate: initialProfile.birthDate,
      referenceSex: initialProfile.referenceSex,
      allergies: Object.freeze([...allergies]),
      careSpaceId: scope?.careSpaceId ?? '',
      ...(scope?.guardianId === undefined ? {} : { guardianId: scope.guardianId }),
    });

    if (!onSaveProfile) {
      setSaveError(messageForError('SERVICE_UNAVAILABLE'));
      setIsSubmitting(false);
      return;
    }

    const complete = (result: EditChildSaveResult | void) => {
      if (result?.status === 'error') {
        setSaveError(messageForError(result.code));
        setIsSubmitting(false);
        return;
      }
      setHasSaved(true);
      setIsConfirming(false);
      setIsSubmitting(false);
    };

    try {
      const result: EditChildSaveResult | void | Promise<EditChildSaveResult | void> = onSaveProfile(submission);
      if (result && typeof result === 'object' && 'then' in result && typeof result.then === 'function') {
        void (result as Promise<EditChildSaveResult | void>).then(complete).catch(() => {
          setSaveError(messageForError('SERVICE_UNAVAILABLE'));
          setIsSubmitting(false);
        });
        return;
      }
      complete(result as EditChildSaveResult | void);
    } catch {
      setSaveError(messageForError('SERVICE_UNAVAILABLE'));
      setIsSubmitting(false);
    }
  };

  if (loadState === 'loading') {
    return (
      <View style={[styles.feedbackScreen, { backgroundColor: theme.background }]} testID="edit-child-screen">
        <ActivityIndicator color={theme.actionPrimary} accessibilityLabel="Cargando perfil del niño" />
        <Text colorRole="muted">Cargando perfil del niño…</Text>
      </View>
    );
  }

  if (loadState === 'empty') {
    return (
      <View style={[styles.feedbackScreen, { backgroundColor: theme.background }]} testID="edit-child-screen">
        <Text variant="titleMedium" colorRole="primary">No hay un perfil de niño disponible.</Text>
        {onRetry ? <Button onPress={onRetry} variant="outline" testID="retry-load-button">Reintentar</Button> : null}
      </View>
    );
  }

  if (loadState === 'error') {
    return (
      <View style={[styles.feedbackScreen, { backgroundColor: theme.background }]} testID="edit-child-screen">
        <Text variant="titleMedium" colorRole="primary" accessibilityRole="alert">
          {errorMessage ?? 'No se pudo cargar el perfil.'}
        </Text>
        {onRetry ? <Button onPress={onRetry} variant="outline" testID="retry-load-button">Reintentar</Button> : null}
      </View>
    );
  }

  if (!scopeIsValid) {
    return (
      <View style={[styles.feedbackScreen, { backgroundColor: theme.background }]} testID="edit-child-screen">
        <Text variant="titleMedium" colorRole="primary" accessibilityRole="alert">
          Este perfil ya no está disponible en el espacio activo.
        </Text>
        {onCancel ? <Button onPress={onCancel} variant="outline" testID="cancel-button">Volver</Button> : null}
        <Button onPress={handleReview} disabled testID="save-button">Guardar Cambios</Button>
      </View>
    );
  }

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.scrollContent}
      testID="edit-child-screen"
    >
      <View style={styles.header}>
        <Text variant="titleLarge" colorRole="primary" accessibilityRole="header">
          Editar Perfil de {initialProfile.childName}
        </Text>
        <Text variant="bodyMedium" colorRole="muted">
          Actualiza los datos básicos del expediente. Los cambios se revisan antes de enviarse al espacio de cuidado.
        </Text>
      </View>

      <Card style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <CardContent style={styles.formContainer}>
          <Input
            label="Nombre o Apodo"
            value={name}
            onChangeText={(value) => { setName(value); setSaveError(null); setHasSaved(false); }}
            autoCapitalize="words"
            testID="edit-child-name-input"
          />
          <Input
            label="Apellidos"
            value={familyNames}
            onChangeText={(value) => { setFamilyNames(value); setSaveError(null); setHasSaved(false); }}
            autoCapitalize="words"
            testID="edit-child-family-names-input"
          />
          <Input
            label="Nombre preferido (opcional)"
            value={preferredName}
            onChangeText={(value) => { setPreferredName(value); setSaveError(null); setHasSaved(false); }}
            autoCapitalize="words"
            testID="edit-child-preferred-name-input"
          />
          <Input
            label="Alergias e intolerancias (separadas por comas)"
            value={allergyText}
            onChangeText={(value) => {
              setAllergies(value.split(',').map((item) => item.trim()).filter(Boolean));
              setSaveError(null);
              setHasSaved(false);
            }}
            multiline
            testID="edit-child-allergies-input"
          />
        </CardContent>
      </Card>

      <Card style={[styles.card, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
        <CardContent style={styles.protectedCard}>
          <Text variant="titleMedium" colorRole="primary">Datos clínicos protegidos</Text>
          <Text colorRole="muted">La fecha y el sexo de referencia no se pueden editar aquí.</Text>
          <View accessible accessibilityLabel="Fecha de nacimiento protegida" accessibilityState={{ disabled: true }} style={styles.protectedRow}>
            <Text variant="caption" colorRole="muted">Fecha de nacimiento</Text>
            <Text colorRole="primary">{initialProfile.birthDate || 'No indicada'}</Text>
          </View>
          <View accessible accessibilityLabel="Sexo de referencia protegido" accessibilityState={{ disabled: true }} style={styles.protectedRow}>
            <Text variant="caption" colorRole="muted">Sexo de referencia</Text>
            <Text colorRole="primary">{initialProfile.referenceSex === 'female' ? 'Niña' : 'Niño'}</Text>
          </View>
        </CardContent>
      </Card>

      {saveError ? (
        <View style={[styles.errorBox, { backgroundColor: theme.surfaceSubtle }]} accessibilityRole="alert">
          <Text colorRole="error">{saveError}</Text>
          {onRetry ? <Button onPress={onRetry} variant="outline" accessibilityLabel="Reintentar actualización" testID="retry-save-button">Reintentar</Button> : null}
        </View>
      ) : null}
      {hasSaved ? <Text colorRole="info" accessibilityLiveRegion="polite">Perfil actualizado.</Text> : null}

      {isConfirming ? (
        <View style={[styles.confirmation, { backgroundColor: theme.actionSecondary }]} testID="edit-confirmation">
          <Text variant="titleMedium" colorRole="primary">¿Confirmas los cambios?</Text>
          <Text colorRole="muted">Solo se enviarán los campos editables. Los datos clínicos protegidos permanecerán sin cambios.</Text>
          <View style={styles.confirmationActions}>
            <Button onPress={() => setIsConfirming(false)} variant="outline" disabled={busy} testID="cancel-confirm-button">Revisar</Button>
            <Button onPress={handleConfirm} loading={busy} disabled={busy} accessibilityLabel={busy ? 'Guardar cambios, guardando' : 'Confirmar y guardar cambios'} testID="confirm-save-button">
              Confirmar y Guardar
            </Button>
          </View>
        </View>
      ) : null}

      <View style={styles.footer}>
        {onCancel ? <Pressable onPress={onCancel} accessibilityRole="button" accessibilityLabel="Cancelar edición" style={styles.cancelButton} testID="cancel-button"><Text colorRole="action">Cancelar</Text></Pressable> : null}
        <Button
          onPress={handleReview}
          disabled={!editableDraftIsValid || busy || hasSaved}
          accessibilityLabel={busy ? 'Guardar cambios, guardando' : 'Guardar cambios'}
          fullWidth
          testID="save-button"
        >
          {busy ? 'Guardando…' : 'Guardar Cambios'}
        </Button>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContent: { flexGrow: 1, padding: 24, gap: 16 },
  header: { gap: 8, paddingTop: 16 },
  card: { borderWidth: 1, borderRadius: 16 },
  formContainer: { gap: 8 },
  protectedCard: { gap: 12 },
  protectedRow: { minHeight: 44, justifyContent: 'center', gap: 2 },
  errorBox: { borderRadius: 12, padding: 12, gap: 10 },
  confirmation: { borderRadius: 16, padding: 16, gap: 10 },
  confirmationActions: { flexDirection: 'row', gap: 12, justifyContent: 'flex-end', flexWrap: 'wrap' },
  footer: { gap: 12, alignItems: 'center', paddingBottom: 16 },
  cancelButton: { minHeight: 44, minWidth: 44, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
  feedbackScreen: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center', gap: 16 },
});
