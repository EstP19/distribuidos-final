import React from 'react';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { MediaPickerScreenScreen, MediaItem } from '../../../screens/documents/MediaPickerScreenScreen';
import { serializeMediaSelection } from '../../../modules/documents/media-selection';

export default function MediaPickerRoute() {
  const router = useRouter();
  const pickMedia = async (): Promise<readonly MediaItem[]> => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, selectionLimit: 5, orderedSelection: true, quality: 0.85, exif: false });
    if (result.canceled) return [];
    return result.assets.filter((asset) => asset.type === 'image').map((asset, index) => ({ id: asset.assetId ?? `${index}-${asset.uri}`, uri: asset.uri, name: asset.fileName ?? `imagen-${index + 1}.jpg`, type: 'image' as const, mimeType: asset.mimeType, sizeBytes: asset.fileSize }));
  };
  return <MediaPickerScreenScreen pickMedia={pickMedia} onSelectMedia={(items) => {
    const media = serializeMediaSelection(items.map((item) => ({ uri: item.uri, name: item.name, mimeType: item.mimeType ?? 'image/jpeg', sizeBytes: item.sizeBytes })));
    if (media) router.replace({ pathname: '/(app)/documents/preview', params: { media } });
  }} onCancel={() => router.back()} />;
}
