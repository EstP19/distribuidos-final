import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { File } from 'expo-file-system';
import { CryptoDigestAlgorithm, digest } from 'expo-crypto';
import { UploadProgressScreenScreen, UploadOperation } from '../../../screens/documents/UploadProgressScreenScreen';
import { getActiveChild, getSupabaseClient } from '../../../modules/platform/supabase-client';
import { FileValidationService } from '../../../modules/documents/file-validation';
import { MAX_DOCUMENT_SIZE_BYTES, CanonicalDocumentPurpose } from '../../../modules/documents/document-contracts';
import { UploadTicketClient, type UploadProgress } from '../../../modules/documents/upload-ticket-client';
import { isBrowserObjectUrl, isLocalDocumentUri, readBrowserObjectUrl, releaseBrowserObjectUrl } from '../../../modules/documents/browser-file';
import { MediaSelectionItem, parseMediaSelection } from '../../../modules/documents/media-selection';
import { CreciendoChildContextClient } from '../../../modules/dashboard/child-context-client';

const first = (value: string | string[] | undefined): string | undefined => Array.isArray(value) ? value[0] : value;
const purposeValues: readonly CanonicalDocumentPurpose[] = ['avatar', 'vaccine_record', 'clinical_attachment', 'generated_report', 'clinical_source'];
const isPurpose = (value: string | undefined): value is CanonicalDocumentPurpose => purposeValues.includes(value as CanonicalDocumentPurpose);
const hex = (buffer: ArrayBuffer): string => Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, '0')).join('');
type PreparedFile = Readonly<{ item: MediaSelectionItem; sizeBytes: number } & ({ nativeFile: File } | { blob: Blob })>;

export default function UploadProgressRoute() {
  const router = useRouter();
  const params = useLocalSearchParams<{ fileUri?: string; fileName?: string; mimeType?: string; purpose?: string; files?: string }>();
  const singleFileUri = first(params.fileUri);
  const singleFile: MediaSelectionItem | undefined = singleFileUri ? {
    uri: singleFileUri,
    name: first(params.fileName) ?? 'Archivo seleccionado',
    mimeType: first(params.mimeType)?.toLowerCase() ?? 'application/octet-stream',
    sizeBytes: undefined,
  } : undefined;
  const batchFiles = parseMediaSelection(first(params.files));
  const files: readonly MediaSelectionItem[] = batchFiles.length > 0 ? batchFiles : singleFile ? [singleFile] : [];
  const requestedPurpose = first(params.purpose);
  const purpose: CanonicalDocumentPurpose = isPurpose(requestedPurpose) ? requestedPurpose : 'clinical_attachment';
  const uploadClient = new UploadTicketClient();
  const contextClient = React.useMemo(() => new CreciendoChildContextClient(), []);
  React.useEffect(() => () => contextClient.cleanup(), [contextClient]);

  const upload: UploadOperation = async ({ signal, onProgress }) => {
    const activeChild = getActiveChild();
    const session = getSupabaseClient().getSession();
    if (!files.length || !activeChild || !session?.accessToken) return { ok: false, code: 'NOT_AUTHORIZED', message: 'Selecciona un niño activo antes de transferir el archivo.' };
    if (!files.every((item) => isLocalDocumentUri(item.uri))) return { ok: false, code: 'INVALID_INPUT', message: 'Uno de los archivos locales no es válido.' };

    try {
      const prepared: PreparedFile[] = [];
      for (const item of files) {
        if (isBrowserObjectUrl(item.uri)) {
          const blob = await readBrowserObjectUrl(item.uri, signal);
          if (!blob) return { ok: false, code: 'INVALID_INPUT', message: 'Uno de los archivos locales ya no está disponible.' };
          if (blob.size <= 0 || blob.size > MAX_DOCUMENT_SIZE_BYTES) return { ok: false, code: 'INVALID_INPUT', message: 'El tamaño del archivo no es válido.' };
          prepared.push({ item, blob, sizeBytes: blob.size });
        } else {
          const nativeFile = new File(item.uri);
          const sizeBytes = nativeFile.size;
          if (!nativeFile.exists || typeof sizeBytes !== 'number' || !Number.isInteger(sizeBytes) || sizeBytes <= 0 || sizeBytes > MAX_DOCUMENT_SIZE_BYTES) {
            return { ok: false, code: 'INVALID_INPUT', message: 'Uno de los archivos locales ya no está disponible.' };
          }
          prepared.push({ item, nativeFile, sizeBytes });
        }
      }

      const totalBytes = prepared.reduce((total, item) => total + item.sizeBytes, 0);
      let completedBytes = 0;
      let lastDocumentId = '';
      for (const item of prepared) {
        if (signal.aborted) return { ok: false, code: 'CANCELLED' };
        const bytes = 'blob' in item ? new Uint8Array(await item.blob.arrayBuffer()) : await item.nativeFile.bytes();
        if (bytes.byteLength !== item.sizeBytes) return { ok: false, code: 'INVALID_INPUT', message: 'El tamaño del archivo cambió antes de transferirlo.' };
        const validation = FileValidationService.validateFileInput({ fileName: item.item.name, mimeType: item.item.mimeType, sizeBytes: item.sizeBytes, bytes }, { maxSizeBytes: MAX_DOCUMENT_SIZE_BYTES });
        if (!validation.valid) return { ok: false, code: 'INVALID_INPUT', message: validation.message };
        const sha256 = hex(await digest(CryptoDigestAlgorithm.SHA256, bytes));
        const contextResult = await contextClient.acquireChildContext({ guardianId: session.guardianId, careSpaceId: activeChild.careSpaceId, childId: activeChild.childId, signal });
        if (contextResult.status !== 'success') return { ok: false, code: contextResult.code === 'CANCELLED' ? 'CANCELLED' : 'NOT_AUTHORIZED', message: 'No se pudo validar el contexto del niño activo.' };
        const ticketResult = await uploadClient.requestUploadTicket({
          scope: { guardianId: session.guardianId, careSpaceId: activeChild.careSpaceId, childId: activeChild.childId, contextToken: contextResult.contextToken },
          request: {
            purpose,
            fileName: validation.normalizedFileName,
            declaredMimeType: validation.mimeType,
            sizeBytes: item.sizeBytes,
            checksum: { algorithm: 'sha256', value: sha256 },
            consent: { granted: true, purpose: 'document_upload' },
            retentionClass: purpose === 'generated_report' ? 'generated_artifact' : purpose === 'clinical_source' ? 'clinical_source' : 'child_record',
            idempotencyKey: `document-upload-${sha256.slice(0, 16)}`,
          },
          signal,
        });
        if (!ticketResult.ok) {
          return { ok: false, code: ticketResult.code === 'NOT_AUTHORIZED' ? 'NOT_AUTHORIZED' : ticketResult.code === 'NETWORK_ERROR' ? 'NETWORK_ERROR' : ticketResult.code === 'SERVICE_UNAVAILABLE' ? 'SERVICE_UNAVAILABLE' : 'INVALID_INPUT' };
        }

        const transfer = {
          ticket: ticketResult.ticket,
          scope: { guardianId: session.guardianId, careSpaceId: activeChild.careSpaceId, childId: activeChild.childId, contextToken: contextResult.contextToken },
          sizeBytes: item.sizeBytes,
          mimeType: item.item.mimeType,
          sha256,
          signal,
          onProgress: (progress: UploadProgress) => onProgress({ bytesUploaded: completedBytes + progress.bytesUploaded, totalBytes, percentage: totalBytes > 0 ? ((completedBytes + progress.bytesUploaded) / totalBytes) * 100 : 0 }),
        };
        const uploadResult = 'blob' in item
          ? await uploadClient.executeUpload({ ...transfer, body: item.blob })
          : await uploadClient.executeFileUpload({ ...transfer, file: item.nativeFile });
        if (!uploadResult.ok) {
          return { ok: false, code: uploadResult.code, message: uploadResult.code === 'UPLOAD_FAILED' ? 'El servicio rechazó la transferencia.' : undefined };
        }
        completedBytes += item.sizeBytes;
        lastDocumentId = ticketResult.ticket.documentId;
      }
      onProgress({ bytesUploaded: totalBytes, totalBytes, percentage: 100 });
      return { ok: true, documentId: lastDocumentId };
    } catch (error) {
      if (signal.aborted || (error instanceof Error && error.name === 'AbortError')) return { ok: false, code: 'CANCELLED' };
      return { ok: false, code: 'UPLOAD_FAILED' };
    }
  };

  const displayName = files.length === 1 ? files[0].name : `${files.length} archivos seleccionados`;
  return (
    <UploadProgressScreenScreen
      fileName={displayName}
      upload={upload}
      onDone={() => {
        files.forEach(({ uri }) => releaseBrowserObjectUrl(uri));
        router.replace('/(app)/documents' as never);
      }}
      onCancelUpload={() => {
        files.forEach(({ uri }) => releaseBrowserObjectUrl(uri));
        router.back();
      }}
    />
  );
}
