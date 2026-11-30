import React from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Platform } from 'react-native';
import { Directory, File, Paths } from 'expo-file-system';
import { DocumentLoadResult, DocumentViewerScreenScreen } from '../../../screens/documents/DocumentViewerScreenScreen';
import { SignedDownloadClient } from '../../../modules/documents/signed-download-client';
import { CanonicalDocumentPurpose, DocumentContractsValidator } from '../../../modules/documents/document-contracts';
import { downloadBrowserFile, releaseBrowserObjectUrl } from '../../../modules/documents/browser-file';
import { getActiveChild, getSupabaseClient } from '../../../modules/platform/supabase-client';
import { CreciendoChildContextClient } from '../../../modules/dashboard/child-context-client';

export default function DocumentViewerRoute() {
  const router = useRouter();
  const params = useLocalSearchParams<{ documentId?: string; fileName?: string; mimeType?: string; purpose?: string }>();
  const documentId = Array.isArray(params.documentId) ? params.documentId[0] : params.documentId;
  const fileName = Array.isArray(params.fileName) ? params.fileName[0] : params.fileName;
  const mimeType = (Array.isArray(params.mimeType) ? params.mimeType[0] : params.mimeType)?.toLowerCase();
  const requestedPurpose = Array.isArray(params.purpose) ? params.purpose[0] : params.purpose;
  const purposeValues: readonly CanonicalDocumentPurpose[] = ['avatar', 'vaccine_record', 'clinical_attachment', 'generated_report', 'clinical_source'];
  const purpose: CanonicalDocumentPurpose = purposeValues.includes(requestedPurpose as CanonicalDocumentPurpose) ? requestedPurpose as CanonicalDocumentPurpose : 'clinical_attachment';
  const downloadClient = React.useMemo(() => new SignedDownloadClient(), []);
  const contextClient = React.useMemo(() => new CreciendoChildContextClient(), []);
  const browserFile = React.useRef<{ uri: string; fileName: string; guardianId: string; childId: string; careSpaceId: string }>(undefined);
  React.useEffect(() => () => {
    contextClient.cleanup();
    releaseBrowserObjectUrl(browserFile.current?.uri);
    browserFile.current = undefined;
  }, [contextClient]);

  const loadDocument = React.useCallback(async ({ signal }: { signal: AbortSignal }): Promise<DocumentLoadResult> => {
    const activeChild = getActiveChild();
    const session = getSupabaseClient().getSession();
    if (!documentId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(documentId) || !activeChild || !session?.accessToken) return { ok: false, code: 'NOT_AUTHORIZED', message: 'No hay un documento autorizado para el niño activo.' };
    const isWeb = Platform.OS === 'web';
    if (!mimeType || !fileName || (isWeb && !DocumentContractsValidator.isValidMimeType(mimeType))) return { ok: false, code: 'INVALID_INPUT', message: 'Faltan metadatos válidos para abrir el documento.' };
    releaseBrowserObjectUrl(browserFile.current?.uri);
    browserFile.current = undefined;
    const contextResult = await contextClient.acquireChildContext({
      guardianId: session.guardianId,
      careSpaceId: activeChild.careSpaceId,
      childId: activeChild.childId,
      signal,
    });
    if (contextResult.status !== 'success') return { ok: false, code: contextResult.code === 'CANCELLED' ? 'DOWNLOAD_FAILED' : 'NOT_AUTHORIZED', message: 'No se pudo validar el contexto del niño activo.' };
    const ticketResult = await downloadClient.requestDownloadTicket({
      scope: { guardianId: session.guardianId, careSpaceId: activeChild.careSpaceId, childId: activeChild.childId, contextToken: contextResult.contextToken },
      request: { documentId, purpose },
      signal,
    });
    if (!ticketResult.ok) return { ok: false, code: ticketResult.code === 'NOT_AUTHORIZED' ? 'NOT_AUTHORIZED' : ticketResult.code === 'NETWORK_ERROR' ? 'NETWORK_ERROR' : 'DOWNLOAD_FAILED' };
    const extension = mimeType === 'application/pdf' ? 'pdf' : /\.(jpg|jpeg|png|heic)$/iu.exec(fileName)?.[1]?.toLowerCase() ?? 'jpg';
    let localFile: File | undefined;
    if (!isWeb) {
      const directory = new Directory(Paths.cache, 'documents-cache');
      directory.create({ idempotent: true, intermediates: true });
      localFile = new File(directory, `${documentId}.${extension}`);
    }
    let objectUrl: string | undefined;
    const downloadResult = await downloadClient.executeDownload({
      ticket: ticketResult.ticket,
      destinationLocalPath: `documents-cache/${documentId}.${extension}`,
      write: async (_path, bytes) => {
        if (localFile) await localFile.write(bytes);
        else objectUrl = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: mimeType }));
      },
      signal,
    });
    if (!downloadResult.ok) {
      releaseBrowserObjectUrl(objectUrl);
      return { ok: false, code: downloadResult.code === 'EXPIRED_URL' ? 'EXPIRED_URL' : 'DOWNLOAD_FAILED' };
    }
    const fileUri = localFile?.uri ?? objectUrl;
    if (!fileUri) return { ok: false, code: 'DOWNLOAD_FAILED' };
    const displayName = ticketResult.ticket.displayName;
    if (isWeb) {
      const currentChild = getActiveChild();
      if (signal.aborted || getSupabaseClient().getSession()?.guardianId !== session.guardianId || currentChild?.childId !== activeChild.childId || currentChild.careSpaceId !== activeChild.careSpaceId) {
        releaseBrowserObjectUrl(fileUri);
        return { ok: false, code: 'NOT_AUTHORIZED' };
      }
      browserFile.current = { uri: fileUri, fileName: displayName, guardianId: session.guardianId, childId: activeChild.childId, careSpaceId: activeChild.careSpaceId };
    }
    return { ok: true, fileUri, fileName: displayName, mimeType };
  }, [contextClient, documentId, downloadClient, fileName, mimeType, purpose]);

  const download = () => {
    const file = browserFile.current;
    const child = getActiveChild();
    if (file && child?.childId === file.childId && child.careSpaceId === file.careSpaceId && getSupabaseClient().getSession()?.guardianId === file.guardianId) {
      downloadBrowserFile(file.uri, file.fileName);
    }
  };

  return (
    <DocumentViewerScreenScreen
      documentId={documentId}
      fileName={fileName}
      mimeType={mimeType}
      loadDocument={loadDocument}
      onClose={() => router.back()}
      onShare={Platform.OS === 'web' ? download : undefined}
    />
  );
}
