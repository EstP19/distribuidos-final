import React from 'react';
import * as DocumentPicker from 'expo-document-picker';
import { useRouter } from 'expo-router';
import { DocumentPickerScreenScreen, DocumentItem } from '../../../screens/documents/DocumentPickerScreenScreen';

export default function FilePickerRoute() {
  const router = useRouter();
  const pickDocument = async (): Promise<DocumentItem | null> => {
    const result = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/jpeg', 'image/png'], copyToCacheDirectory: true, multiple: false });
    if (result.canceled || !result.assets[0] || !result.assets[0].size || !result.assets[0].mimeType) return null;
    const asset = result.assets[0];
    return { id: `${asset.name}-${asset.lastModified}`, uri: asset.uri, name: asset.name, sizeBytes: asset.size!, mimeType: asset.mimeType! };
  };
  return <DocumentPickerScreenScreen pickDocument={pickDocument} onSelectDocument={(doc) => router.replace({ pathname: '/(app)/documents/preview', params: { fileUri: doc.uri, fileName: doc.name, mimeType: doc.mimeType, sizeBytes: String(doc.sizeBytes) } })} onCancel={() => router.back()} />;
}
