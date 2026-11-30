import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AttachmentPreviewScreenScreen, PreviewAttachment } from '../../../screens/documents/AttachmentPreviewScreenScreen';
import { parseMediaSelection } from '../../../modules/documents/media-selection';
import { releaseBrowserObjectUrl } from '../../../modules/documents/browser-file';

const first = (value: string | string[] | undefined): string | undefined => Array.isArray(value) ? value[0] : value;
export default function AttachmentPreviewRoute() {
  const router = useRouter();
  const params = useLocalSearchParams<{ photoUri?: string; fileUri?: string; fileName?: string; mimeType?: string; sizeBytes?: string; media?: string }>();
  const fileUri = first(params.photoUri) ?? first(params.fileUri);
  const attachments = parseMediaSelection(first(params.media));
  const previewAttachments: readonly PreviewAttachment[] = attachments.map((attachment) => ({ fileUri: attachment.uri, fileName: attachment.name, mimeType: attachment.mimeType, sizeBytes: attachment.sizeBytes }));
  const onConfirmUpload = () => {
    if (attachments.length > 0) {
      router.replace({ pathname: '/(app)/documents/upload', params: { files: JSON.stringify(attachments) } });
      return;
    }
    router.replace({ pathname: '/(app)/documents/upload', params: { fileUri, fileName: first(params.fileName), mimeType: first(params.mimeType) ?? (first(params.photoUri) ? 'image/jpeg' : undefined), sizeBytes: first(params.sizeBytes) } });
  };
  return <AttachmentPreviewScreenScreen attachments={previewAttachments.length > 0 ? previewAttachments : undefined} fileUri={fileUri} fileName={first(params.fileName)} mimeType={first(params.mimeType) ?? (first(params.photoUri) ? 'image/jpeg' : undefined)} sizeBytes={Number(first(params.sizeBytes) ?? 0)} onConfirmUpload={onConfirmUpload} onRetakeOrRemove={() => {
    releaseBrowserObjectUrl(fileUri);
    attachments.forEach(({ uri }) => releaseBrowserObjectUrl(uri));
    router.back();
  }} />;
}
