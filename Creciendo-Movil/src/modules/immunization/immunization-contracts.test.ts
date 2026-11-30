import {
  parseImmunizationAdministrationResponse,
  parseImmunizationScheduleSummary,
  parseVaccineDoseStatus,
} from './immunization-contracts';

const validAdministrationResponse = {
  version: 'creciendo.immunization.v1',
  requestId: 'req_admin_1',
  outcome: 'created',
  administeredOn: '2026-02-01',
  country: 'CO',
  productCode: 'PENTA',
  packageVersion: 'co-pai-2026.1',
  algorithmId: 'vaccination-status-2026-1',
  assessments: [],
  sources: [{ label: 'PAI Colombia', referenceCode: 'PAI-2026', sourceDigest: 'b'.repeat(64) }],
};

describe('immunization-contracts', () => {
  describe('parseVaccineDoseStatus', () => {
    test('parses valid vaccine dose status object', () => {
      const input = {
        id: 'dose_bcg_1',
        vaccineCode: 'BCG',
        vaccineName: 'BCG (Tuberculosis)',
        doseNumber: 1,
        targetAgeMonths: 0,
        statusCode: 'APPLIED',
        appliedDate: '2026-01-05T00:00:00Z',
        source: 'OFFICIAL_RECORD',
      };

      const result = parseVaccineDoseStatus(input);
      expect(result).not.toBeNull();
      expect(result?.vaccineCode).toBe('BCG');
      expect(result?.statusCode).toBe('APPLIED');
      expect(result?.source).toBe('OFFICIAL_RECORD');
    });

    test('rejects invalid status code or missing required fields', () => {
      expect(parseVaccineDoseStatus(null)).toBeNull();
      expect(
        parseVaccineDoseStatus({
          id: 'd_1',
          vaccineCode: 'BCG',
          statusCode: 'INVALID_STATUS',
        })
      ).toBeNull();
    });
  });

  describe('parseImmunizationScheduleSummary', () => {
    test('parses full schedule summary for Colombia PAI package', () => {
      const input = {
        childId: 'ch_1',
        careSpaceId: 'cs_1',
        packageInfo: {
          jurisdiction: 'CO_PAI',
          packageVersion: '2026.1',
          effectiveDate: '2026-01-01',
        },
        doses: [
          {
            id: 'dose_bcg_1',
            vaccineCode: 'BCG',
            vaccineName: 'BCG',
            doseNumber: 1,
            targetAgeMonths: 0,
            statusCode: 'APPLIED',
          },
          {
            id: 'dose_hep_b_1',
            vaccineCode: 'HEPATITIS_B',
            vaccineName: 'Hepatitis B RN',
            doseNumber: 1,
            targetAgeMonths: 0,
            statusCode: 'APPLIED',
          },
        ],
        evaluatedAt: '2026-03-01T10:00:00Z',
      };

      const result = parseImmunizationScheduleSummary(input);
      expect(result).not.toBeNull();
      expect(result?.packageInfo.jurisdiction).toBe('CO_PAI');
      expect(result?.doses.length).toBe(2);
    });

    test('returns null if childId or packageInfo is missing', () => {
      expect(parseImmunizationScheduleSummary({})).toBeNull();
    });
  });

  describe('parseImmunizationAdministrationResponse', () => {
    test('parses the versioned backend response', () => {
      const result = parseImmunizationAdministrationResponse(validAdministrationResponse);

      expect(result).not.toBeNull();
      expect(result?.outcome).toBe('created');
      expect(result?.country).toBe('CO');
    });

    test('rejects a response with the wrong version or outcome', () => {
      expect(
        parseImmunizationAdministrationResponse({ ...validAdministrationResponse, version: 'v0' })
      ).toBeNull();
      expect(
        parseImmunizationAdministrationResponse({ ...validAdministrationResponse, outcome: 'success' })
      ).toBeNull();
      expect(
        parseImmunizationAdministrationResponse({ ...validAdministrationResponse, sources: [] })
      ).toBeNull();
    });
  });
});
