import { requestUnofficialImmunizationCard } from './immunization-card-request';

describe('requestUnofficialImmunizationCard', () => {
  test('returns mock card result when no httpClient is provided', async () => {
    const res = await requestUnofficialImmunizationCard('ch_100', 'cs_200');

    expect(res.success).toBe(true);
    expect(res.signedDownloadUrl).toContain('ch_100_immunization_card.pdf');
    expect(res.isUnofficialDisclaimerConfirmed).toBe(true);
  });

  test('calls http client endpoint when provided', async () => {
    const mockHttpClient: any = {
      post: jest.fn().mockResolvedValue({
        success: true,
        signedDownloadUrl: 'https://storage.creciendo.app/real.pdf',
        isUnofficialDisclaimerConfirmed: true,
      }),
    };

    const res = await requestUnofficialImmunizationCard('ch_100', 'cs_200', mockHttpClient);

    expect(res.success).toBe(true);
    expect(mockHttpClient.post).toHaveBeenCalledWith(
      '/api/v1/care-spaces/cs_200/children/ch_100/immunization/card/pdf'
    );
  });
});
