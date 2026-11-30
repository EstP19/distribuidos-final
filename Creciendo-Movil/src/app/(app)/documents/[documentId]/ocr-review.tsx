import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { parseExtractionDraft } from '../../../../modules/documents/document-contracts';
import { OcrDraftReviewScreenScreen } from '../../../../screens/documents/OcrDraftReviewScreenScreen';

const first = (value: string | string[] | undefined): string | undefined => Array.isArray(value) ? value[0] : value;

export default function OcrDraftReviewRoute() {
  const router = useRouter();
  const params = useLocalSearchParams<{ documentId?: string; draft?: string; sourceImageUri?: string }>();
  const documentId = first(params.documentId);
  const draftJson = first(params.draft);
  let draft;
  if (draftJson) {
    try {
      const parsed = parseExtractionDraft(JSON.parse(draftJson));
      if (parsed.ok) draft = parsed.value;
    } catch {
      draft = undefined;
    }
  }

  return <OcrDraftReviewScreenScreen documentId={documentId} draft={draft} sourceImageUri={first(params.sourceImageUri)} onRejectDraft={() => router.back()} />;
}
