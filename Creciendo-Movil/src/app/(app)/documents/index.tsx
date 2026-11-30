import React from 'react';
import { useRouter } from 'expo-router';
import { AttachmentGalleryScreenScreen } from '../../../screens/documents/AttachmentGalleryScreenScreen';
import { getActiveChild, getSupabaseClient } from '../../../modules/platform/supabase-client';
import { CreciendoChildContextClient } from '../../../modules/dashboard/child-context-client';
import { DocumentListClient } from '../../../modules/documents/document-list-client';

export default function AttachmentGalleryRoute() {
  const router = useRouter();
  const activeChild = getActiveChild();
  const documentClient = React.useMemo(() => new DocumentListClient(), []);
  const contextClient = React.useMemo(() => new CreciendoChildContextClient(), []);
  React.useEffect(() => () => contextClient.cleanup(), [contextClient]);
  const loadDocuments = React.useCallback(async (input: Readonly<{ childId: string; careSpaceId: string; cursor?: string; signal: AbortSignal }>) => {
    const session = getSupabaseClient().getSession();
    if (!session) return { ok: false as const, code: 'NOT_AUTHORIZED' as const };
    const context = await contextClient.acquireChildContext({ guardianId: session.guardianId, careSpaceId: input.careSpaceId, childId: input.childId, signal: input.signal });
    if (context.status !== 'success') return { ok: false as const, code: context.code === 'NETWORK_ERROR' ? 'NETWORK_ERROR' as const : 'NOT_AUTHORIZED' as const };
    return documentClient.list({ scope: { guardianId: session.guardianId, careSpaceId: input.careSpaceId, childId: input.childId, contextToken: context.contextToken }, cursor: input.cursor, signal: input.signal });
  }, [contextClient, documentClient]);

  return (
    <AttachmentGalleryScreenScreen
      childId={activeChild?.childId}
      careSpaceId={activeChild?.careSpaceId}
      childName={activeChild?.name}
      loadDocuments={loadDocuments}
      onSelectDocumentItem={(doc) => {
        router.push({ pathname: `/(app)/documents/${doc.id}` as any, params: { fileName: doc.fileName, mimeType: doc.mimeType, purpose: doc.purpose } });
      }}
      onAddDocument={() => {
        router.push('/(app)/documents/media-picker' as any);
      }}
    />
  );
}
