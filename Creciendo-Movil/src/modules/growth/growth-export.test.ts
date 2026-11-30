import { exportGrowthSummary, formatGrowthExportSummary } from './growth-export';
import { AnthropometryMeasurement } from './growth-contracts';
import { File } from 'expo-file-system';

const sampleMeasurements: AnthropometryMeasurement[] = [
  {
    id: 'm_1',
    childId: 'ch_1',
    careSpaceId: 'cs_1',
    measurementType: 'WEIGHT',
    value: 5.4,
    unit: 'kg',
    measuredAt: '2026-02-01T10:00:00Z',
    source: 'GUARDIAN_OBSERVATION',
  },
];

const backendSummary = {
  status: 'ready' as const,
  version: 'creciendo.growth-summary.v1',
  source: 'Agent Trujillo',
  content: 'Resumen autorizado por el backend.',
};

describe('growth-export', () => {
  test('reports a failed native export write without sharing', async () => {
    const writeSpy = jest.spyOn(File.prototype, 'write').mockRejectedValueOnce(new Error('write failed'));
    const shareDocument = jest.fn(async () => ({ status: 'success' as const, action: 'shared' as const }));
    try {
      await expect(exportGrowthSummary({ childId: 'ch_1', careSpaceId: 'cs_1', childName: 'Example', measurements: sampleMeasurements, summary: backendSummary }, undefined, { nativeSharing: { shareDocument } })).resolves.toEqual({ status: 'error', errorMessage: 'EXPORT_FILE_FAILED' });
      expect(shareDocument).not.toHaveBeenCalled();
    } finally {
      writeSpy.mockRestore();
    }
  });

  test('waits for the native export write before sharing the report', async () => {
    const originalWrite = File.prototype.write;
    let finishWrite!: () => void;
    let notifyWriteStarted!: () => void;
    const writeStarted = new Promise<void>((resolve) => { notifyWriteStarted = resolve; });
    const writePending = new Promise<void>((resolve) => { finishWrite = resolve; });
    const writeSpy = jest.spyOn(File.prototype, 'write').mockImplementation(function (this: File, ...args) {
      notifyWriteStarted();
      return writePending.then(() => originalWrite.apply(this, args));
    });
    const shareDocument = jest.fn(async () => ({ status: 'success' as const, action: 'shared' as const }));
    try {
      const operation = exportGrowthSummary({ childId: 'ch_1', careSpaceId: 'cs_1', childName: 'Example', measurements: sampleMeasurements, summary: backendSummary }, undefined, { nativeSharing: { shareDocument } });
      await writeStarted;
      await Promise.resolve();
      const sharedBeforeWriteFinished = shareDocument.mock.calls.length > 0;
      finishWrite();
      expect(await operation).toEqual({ status: 'shared' });
      expect(sharedBeforeWriteFinished).toBe(false);
      expect(shareDocument).toHaveBeenCalledTimes(1);
    } finally {
      finishWrite();
      writeSpy.mockRestore();
    }
  });

  test('creates and cleans a real local export before sharing it', async () => {
    const cleanup = jest.fn(async () => undefined);
    const writeExport = jest.fn(async () => ({ localFilePath: 'file:///cache/growth-summary.txt', cleanup }));
    const shareDocument = jest.fn(async () => ({ status: 'success' as const, action: 'shared' as const }));
    const exportWithAdapters = exportGrowthSummary as unknown as (
      request: Parameters<typeof exportGrowthSummary>[0],
      mockShareHandler: undefined,
      adapters: { writeExport: typeof writeExport; nativeSharing: { shareDocument: typeof shareDocument } },
    ) => Promise<{ status: string }>;

    const result = await exportWithAdapters({ childId: 'ch_1', careSpaceId: 'cs_1', childName: 'Mateo', measurements: sampleMeasurements, summary: backendSummary }, undefined, { writeExport, nativeSharing: { shareDocument } });

    expect(result.status).toBe('shared');
    expect(writeExport).toHaveBeenCalledWith(expect.stringContaining('REPORTE DE CRECIMIENTO INFANTIL'));
    expect(shareDocument).toHaveBeenCalledWith(expect.objectContaining({ localFilePath: 'file:///cache/growth-summary.txt', mimeType: 'text/plain' }), undefined);
    expect(cleanup).toHaveBeenCalledTimes(1);
  });

  test('formats growth summary export header and non-diagnostic disclaimer', () => {
    const text = formatGrowthExportSummary({
      childId: 'ch_1',
      careSpaceId: 'cs_1',
      childName: 'Mateo',
      measurements: sampleMeasurements,
      summary: backendSummary,
    });

    expect(text).toContain('REPORTE DE CRECIMIENTO INFANTIL');
    expect(text).toContain('No constituye un diagnóstico médico');
    expect(text).toContain('Niño(a): Mateo');
    expect(text).toContain('WEIGHT: 5.4 kg');
  });

  test('exports summary via native share successfully', async () => {
    const res = await exportGrowthSummary({
      childId: 'ch_1',
      careSpaceId: 'cs_1',
      childName: 'Mateo',
      measurements: sampleMeasurements,
      summary: backendSummary,
    });

    expect(res.status).toBe('shared');
  });

  test('handles cancelled native share gracefully', async () => {
    const res = await exportGrowthSummary(
      {
        childId: 'ch_1',
        careSpaceId: 'cs_1',
        childName: 'Mateo',
        measurements: sampleMeasurements,
        summary: backendSummary,
      },
      async () => ({ status: 'success', action: 'dismissed' })
    );

    expect(res.status).toBe('cancelled');
  });

  test('fails if measurements array is empty', async () => {
    const res = await exportGrowthSummary({
      childId: 'ch_1',
      careSpaceId: 'cs_1',
      childName: 'Mateo',
      measurements: [],
    });

    expect(res.status).toBe('error');
    expect(res.errorMessage).toBe('NO_MEASUREMENTS_TO_EXPORT');
  });

  test('does not export a locally assembled clinical summary when backend summary is unavailable', async () => {
    const result = await exportGrowthSummary({
      childId: 'ch_1',
      careSpaceId: 'cs_1',
      childName: 'Mateo',
      measurements: sampleMeasurements,
    });

    expect(result).toEqual({ status: 'error', errorMessage: 'GROWTH_SUMMARY_UNAVAILABLE' });
  });
});
