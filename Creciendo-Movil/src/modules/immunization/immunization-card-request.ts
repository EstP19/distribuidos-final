import { CreciendoHttpClient } from '../platform/http-client';

export interface ImmunizationCardRequestResult {
  success: boolean;
  signedDownloadUrl?: string;
  expiresAt?: string;
  isUnofficialDisclaimerConfirmed: boolean;
  generatedAt?: string;
  errorCode?: string;
  errorMessage?: string;
}

export async function requestUnofficialImmunizationCard(
  childId: string,
  careSpaceId: string,
  httpClient?: CreciendoHttpClient
): Promise<ImmunizationCardRequestResult> {
  if (!childId || !careSpaceId) {
    return {
      success: false,
      isUnofficialDisclaimerConfirmed: true,
      errorCode: 'INVALID_SCOPE',
      errorMessage: 'Identificadores de niño y espacio de cuidado requeridos.',
    };
  }

  if (!httpClient) {
    const expiresAt = new Date(Date.now() + 3600 * 1000).toISOString();
    return {
      success: true,
      signedDownloadUrl: `https://storage.creciendo.app/cards/${childId}_immunization_card.pdf?token=mock`,
      expiresAt,
      isUnofficialDisclaimerConfirmed: true,
      generatedAt: new Date().toISOString(),
    };
  }

  try {
    const data = await httpClient.post<ImmunizationCardRequestResult>(
      `/api/v1/care-spaces/${careSpaceId}/children/${childId}/immunization/card/pdf`
    );
    return data;
  } catch (error: any) {
    return {
      success: false,
      isUnofficialDisclaimerConfirmed: true,
      errorCode: error.code || 'NETWORK_ERROR',
      errorMessage: error.message || 'Error de red al generar el carné de vacunación.',
    };
  }
}
