import { CameraView, type CameraCapturedPicture } from 'expo-camera';
import React, { useRef, useState } from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Button, Card, CardContent, Text, View } from '../../ui';

export interface CameraScreenScreenProps {
  readonly hasPermission: boolean;
  readonly onRequestPermission?: () => void;
  readonly onCapturePhoto?: (photoUri: string, metadata?: Pick<CameraCapturedPicture, 'width' | 'height' | 'format'>) => void | Promise<void>;
  readonly onCancel?: () => void;
  readonly capturePhoto?: () => Promise<CameraCapturedPicture>;
}

export const CameraScreenScreen: React.FC<CameraScreenScreenProps> = ({ hasPermission, onRequestPermission, onCapturePhoto, onCancel, capturePhoto }) => {
  const cameraRef = useRef<CameraView>(null);
  const [ready, setReady] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!hasPermission) return (
    <View style={styles.permissionContainer} testID="camera-permission-required">
      <Card style={styles.permissionCard}><CardContent style={styles.permissionContent}>
        <Text variant="titleMedium" style={styles.permissionTitle}>Permiso de Cámara Requerido</Text>
        <Text variant="bodyMedium" colorRole="muted">Se usa únicamente para capturar un documento que tú elijas guardar. La imagen no se carga automáticamente.</Text>
        {onRequestPermission && <Button variant="default" onPress={onRequestPermission} accessibilityLabel="Conceder permiso de cámara" testID="grant-camera-permission-button">Conceder permiso</Button>}
      </CardContent></Card>
    </View>
  );

  const handleCapture = async () => {
    if (capturing) return;
    setCapturing(true); setError(null);
    try {
      const photo = capturePhoto ? await capturePhoto() : await cameraRef.current?.takePictureAsync({ quality: 0.85, exif: false, skipProcessing: false });
      if (!photo?.uri) { setError('No se pudo capturar la imagen. Intenta de nuevo.'); return; }
      await onCapturePhoto?.(photo.uri, { width: photo.width, height: photo.height, format: photo.format });
    } catch { setError('No se pudo capturar la imagen. Intenta de nuevo.'); }
    finally { setCapturing(false); }
  };

  return <View style={styles.container} testID="camera-screen">
    <View style={styles.viewfinder} testID="camera-viewfinder">
      <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="back" mode="picture" onCameraReady={() => setReady(true)} onMountError={() => { setReady(false); setError('La cámara no está disponible en este momento.'); }} accessibilityLabel="Vista previa de cámara" />
      {!ready && <Text variant="bodyMedium" style={styles.viewfinderOverlayText}>Preparando cámara…</Text>}
      <Text variant="bodyMedium" style={styles.viewfinderHint}>Encuadra el documento completo</Text>
    </View>
    {error && <Text variant="bodyMedium" colorRole="muted" accessibilityRole="alert" style={styles.error}>{error}</Text>}
    <View style={styles.controlsBar}>
      {onCancel && <TouchableOpacity onPress={onCancel} accessibilityRole="button" accessibilityLabel="Cancelar captura de cámara" style={styles.controlButton} testID="camera-cancel-button"><Text variant="bodyMedium" colorRole="muted">Cancelar</Text></TouchableOpacity>}
      <TouchableOpacity onPress={handleCapture} disabled={capturing} accessibilityRole="button" accessibilityState={{ disabled: capturing }} accessibilityLabel={capturing ? 'Capturando documento' : 'Tomar fotografía del documento'} style={styles.shutterButton} testID="camera-shutter-button"><View style={styles.shutterInner} /></TouchableOpacity>
    </View>
  </View>;
};

const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: '#000000' }, permissionContainer: { flex: 1, padding: 24, justifyContent: 'center', backgroundColor: '#F8FAFC' }, permissionCard: { backgroundColor: '#FFFFFF', borderColor: '#E2E8F0' }, permissionContent: { gap: 16 }, permissionTitle: { fontWeight: '700', color: '#0F172A' }, viewfinder: { flex: 1, justifyContent: 'center', alignItems: 'center', overflow: 'hidden', margin: 24, borderRadius: 16 }, viewfinderOverlayText: { color: '#FFFFFF', backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 }, viewfinderHint: { position: 'absolute', bottom: 20, color: '#FFFFFF', backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 }, error: { color: '#FFFFFF', paddingHorizontal: 24, paddingBottom: 8, textAlign: 'center' }, controlsBar: { height: 100, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: 32, backgroundColor: '#0F172A' }, controlButton: { minHeight: 44, justifyContent: 'center' }, shutterButton: { width: 68, height: 68, borderRadius: 34, borderWidth: 4, borderColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center' }, shutterInner: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#38BDF8' } });
