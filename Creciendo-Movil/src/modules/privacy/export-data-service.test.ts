import { exportAllUserDataAsJson } from './export-data-service';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { StorageService } from '../../services/storage';

jest.mock('expo-file-system/legacy', () => ({
  cacheDirectory: '/mock/cache/',
  documentDirectory: '/mock/doc/',
  writeAsStringAsync: jest.fn().mockResolvedValue(undefined),
  EncodingType: { UTF8: 'utf8' },
}));

jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn().mockResolvedValue(true),
  shareAsync: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('../../services/supabase', () => ({
  supabase: {
    auth: {
      getUser: jest.fn().mockResolvedValue({
        data: { user: { id: 'guardian-123', email: 'test@example.com' } },
      }),
    },
    from: jest.fn().mockReturnValue({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      or: jest.fn().mockReturnThis(),
      order: jest.fn().mockReturnThis(),
      maybeSingle: jest.fn().mockResolvedValue({
        data: { display_name: 'María Gómez', country: 'Colombia' },
      }),
      then: jest.fn().mockImplementation((resolve) =>
        resolve({
          data: [
            {
              id: 'child-1',
              given_names: 'Lucas',
              family_names: 'Gómez',
              date_of_birth: '2025-06-10',
              sex_for_growth: 'male',
              birth_weight_grams: 3400,
            },
          ],
        })
      ),
    }),
  },
}));

describe('Export Data Service', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
  });

  test('compiles all guardian and child records into structured JSON and shares file', async () => {
    await StorageService.setItem('child_profile_child-1', {
      bloodType: 'A+',
      allergies: 'Ninguna',
      history: 'Ninguno',
      birthWeightKg: 3.4,
      birthHeightCm: 50,
      birthHeadCm: 35,
    });

    await StorageService.setItem('growth_cache_child-1', [
      { measured_at: '2025-08-10', weight_kg: 4.8, height_cm: 55 },
    ]);

    await StorageService.setItem('vax_cache_child-1', [
      { vaccineName: 'BCG', administeredAt: '2025-06-10' },
    ]);

    const result = await exportAllUserDataAsJson();

    expect(result.success).toBe(true);
    expect(result.recordCount).toBeGreaterThanOrEqual(1);

    expect(FileSystem.writeAsStringAsync).toHaveBeenCalledWith(
      expect.stringContaining('/mock/cache/creciendo_respaldo_datos_'),
      expect.stringContaining('"application": "Creciendo Móvil"'),
      expect.objectContaining({ encoding: 'utf8' })
    );

    expect(Sharing.shareAsync).toHaveBeenCalledWith(
      expect.stringContaining('.json'),
      expect.objectContaining({
        mimeType: 'application/json',
        dialogTitle: 'Descargar respaldo de datos Creciendo',
      })
    );
  });
});
