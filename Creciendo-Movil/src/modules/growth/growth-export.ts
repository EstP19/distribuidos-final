import { NativeSharing, ShareResult } from '../documents/native-sharing';
import { AnthropometryMeasurement } from './growth-contracts';
import { Directory, File, Paths } from 'expo-file-system';
import * as Crypto from 'expo-crypto';

export interface GrowthExportRequest {
  childId: string;
  careSpaceId: string;
  childName: string;
  measurements: AnthropometryMeasurement[];
  summary?: GrowthExportSummary;
}

export interface GrowthExportSummary {
  readonly status: 'ready';
  readonly version: string;
  readonly source: string;
  readonly content: string;
}

export interface GrowthExportResult {
  status: 'shared' | 'cancelled' | 'error';
  errorMessage?: string;
}

export interface GrowthExportFile {
  readonly localFilePath: string;
  readonly cleanup: () => Promise<void>;
}

export interface GrowthExportAdapters {
  readonly writeExport?: (content: string) => Promise<GrowthExportFile>;
  readonly nativeSharing?: Pick<NativeSharing, 'shareDocument'>;
}

const createGrowthExportFile = async (content: string): Promise<GrowthExportFile> => {
  const file = new File(new Directory(Paths.cache, 'growth-exports'), `growth-${Crypto.randomUUID()}.txt`);
  file.parentDirectory.create({ idempotent: true, intermediates: true });
  await file.write(content);
  return {
    localFilePath: file.uri,
    cleanup: async () => { if (file.exists) file.delete(); },
  };
};

export function formatGrowthExportSummary(request: GrowthExportRequest): string {
  const disclaimer = 'REPORTE DE CRECIMIENTO INFANTIL (USO INFORMATIVO)\nEste reporte contiene datos registrados por el tutor y evaluaciones backend. No constituye un diagnóstico médico.';
  const summary = request.summary;
  const header = `Niño(a): ${request.childName}\nRegistros Totales: ${request.measurements.length}\nFuente: ${summary?.source ?? 'Backend no disponible'}\nVersión: ${summary?.version ?? 'no disponible'}\nFecha de Generación: ${new Date().toISOString().substring(0, 10)}`;

  const lines = request.measurements.map(
    (m) => `- ${m.measuredAt.substring(0, 10)} | ${m.measurementType}: ${m.value} ${m.unit} (${m.source})`
  );

  return `${disclaimer}\n\n${header}\n\nResumen autorizado:\n${summary?.content ?? 'No hay un resumen clínico autorizado disponible.'}\n\nDetalle de Mediciones:\n${lines.join('\n')}`;
}

export async function exportGrowthSummary(
  request: GrowthExportRequest,
  mockShareHandler?: () => Promise<ShareResult>,
  adapters: GrowthExportAdapters = {},
): Promise<GrowthExportResult> {
  if (!request.childId || !request.careSpaceId) {
    return { status: 'error', errorMessage: 'CHILD_SCOPE_REQUIRED' };
  }

  if (request.measurements.length === 0) {
    return { status: 'error', errorMessage: 'NO_MEASUREMENTS_TO_EXPORT' };
  }

  if (!request.summary || request.summary.status !== 'ready') {
    return { status: 'error', errorMessage: 'GROWTH_SUMMARY_UNAVAILABLE' };
  }

  const nativeSharing = adapters.nativeSharing ?? new NativeSharing();
  let shareResult: ShareResult;
  if (mockShareHandler && !adapters.writeExport) {
    shareResult = await nativeSharing.shareDocument({ localFilePath: 'file:///legacy-growth-summary.txt', mimeType: 'text/plain', dialogTitle: `Resumen de Crecimiento - ${request.childName}` }, () => mockShareHandler());
  } else {
    let exportFile: GrowthExportFile;
    try {
      exportFile = await (adapters.writeExport ?? createGrowthExportFile)(formatGrowthExportSummary(request));
    } catch {
      return { status: 'error', errorMessage: 'EXPORT_FILE_FAILED' };
    }
    try {
      shareResult = await nativeSharing.shareDocument({ localFilePath: exportFile.localFilePath, mimeType: 'text/plain', dialogTitle: `Resumen de Crecimiento - ${request.childName}` }, mockShareHandler ? () => mockShareHandler() : undefined);
    } finally {
      try { await exportFile.cleanup(); } catch { /* Cleanup remains best effort; no protected path is exposed. */ }
    }
  }

  if (shareResult.status === 'success') {
    if (shareResult.action === 'shared') {
      return { status: 'shared' };
    }
    return { status: 'cancelled' };
  }

  return { status: 'error', errorMessage: shareResult.message || 'SHARE_FAILED' };
}
