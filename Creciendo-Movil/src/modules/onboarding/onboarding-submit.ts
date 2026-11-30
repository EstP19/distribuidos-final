import { getSupabaseClient, setActiveChild } from '../platform/supabase-client';
import { CreciendoApiError } from '../platform/api-errors';
import { OnboardingFormState } from './onboarding-draft-store';
import { OnboardingDraftPayload } from './onboarding-draft';
import {
  OnboardingAdapterErrorCode,
  OnboardingHttpClient,
  OnboardingDraftInput,
  buildOnboardingRequest,
  createOnboarding,
  getOrCreateOnboardingIdempotencyKey,
  onboardingErrorMessage,
  mapOnboardingError,
} from './onboarding-client';

export type OnboardingSubmitResult =
  | {
      status: 'created';
      careSpaceId: string;
      childId: string;
      resourceVersion: number;
      idempotencyKey: string;
    }
  | {
      status: 'pending';
      code: 'NETWORK_ERROR';
      idempotencyKey: string;
      message: string;
    }
  | {
      status: 'error';
      code: Exclude<OnboardingAdapterErrorCode, 'NETWORK_ERROR'>;
      idempotencyKey?: string;
      message: string;
      requestId?: string;
    };

export interface SubmitOnboardingOptions {
  /** Legacy local draft field; never used as authority or sent to the backend. */
  guardianId?: string;
  draftPayload: OnboardingDraftInput;
  idempotencyKey?: string;
  httpClient?: OnboardingHttpClient;
}

function activateCreatedChild(
  draft: OnboardingDraftInput,
  result: Extract<OnboardingSubmitResult, { status: 'created' }>,
): void {
  const session = getSupabaseClient().getSession();
  const childName = 'childName' in draft ? draft.childName : draft.childFirstName;
  const birthDate = draft.birthDate || '';
  const careSpaceName = draft.careSpaceName || 'Espacio de Cuidado';

  if (!session?.guardianId || !childName || !birthDate) return;

  setActiveChild({
    childId: result.childId,
    name: childName,
    birthDate,
    careSpaceName,
    careSpaceId: result.careSpaceId,
  });
}

export async function submitOnboarding(
  options: SubmitOnboardingOptions,
): Promise<OnboardingSubmitResult> {
  const idempotencyKey = getOrCreateOnboardingIdempotencyKey(options.draftPayload, options.idempotencyKey);
  const client = getSupabaseClient();
  const guardianId = client.getSession()?.guardianId;
  const session = await client.restoreSession();

  if (!session?.accessToken || !guardianId || session.guardianId !== guardianId || client.getSession()?.guardianId !== guardianId) {
    return {
      status: 'error',
      code: 'UNAUTHORIZED',
      message: onboardingErrorMessage('UNAUTHORIZED'),
    };
  }

  try {
    const response = await createOnboarding(
      options.draftPayload,
      idempotencyKey,
      session.accessToken,
      options.httpClient,
    );
    if (client.getSession()?.guardianId !== guardianId) return { status: 'error', code: 'UNAUTHORIZED', message: onboardingErrorMessage('UNAUTHORIZED') };
    const createdResult: OnboardingSubmitResult = {
      status: 'created',
      careSpaceId: response.careSpaceId,
      childId: response.childId,
      resourceVersion: response.resourceVersion,
      idempotencyKey,
    };
    activateCreatedChild(options.draftPayload, createdResult);
    return createdResult;
  } catch (error) {
    const code = mapOnboardingError(error);
    const requestId = error instanceof CreciendoApiError ? error.requestId : undefined;
    if (code === 'NETWORK_ERROR') {
      return {
        status: 'pending',
        code,
        idempotencyKey,
        message: onboardingErrorMessage(code),
      };
    }

    return {
      status: 'error',
      code,
      idempotencyKey,
      message: onboardingErrorMessage(code),
      requestId,
    };
  }
}

export type { OnboardingFormState, OnboardingDraftPayload };
export { buildOnboardingRequest };
