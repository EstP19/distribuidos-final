import React from 'react';
import { useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { isLocalDocumentUri, releaseBrowserObjectUrl, toLocalPhotoUri } from '../../../modules/documents/browser-file';
import { CameraScreenScreen } from '../../../screens/documents/CameraScreenScreen';

export default function PrivateCameraRoute() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  return <CameraScreenScreen
    hasPermission={permission?.granted === true}
    onRequestPermission={() => { void requestPermission(); }}
    onCapturePhoto={async (uri, metadata) => {
      const photoUri = await toLocalPhotoUri(uri);
      if (!isLocalDocumentUri(photoUri)) throw new Error('INVALID_LOCAL_PHOTO');
      try {
        router.replace({
          pathname: '/(app)/documents/preview',
          params: {
            photoUri,
            mimeType: metadata?.format === 'png' ? 'image/png' : 'image/jpeg',
            width: String(metadata?.width ?? ''),
            height: String(metadata?.height ?? ''),
          },
        });
      } catch (error) {
        releaseBrowserObjectUrl(photoUri);
        throw error;
      }
    }}
    onCancel={() => router.back()}
  />;
}
