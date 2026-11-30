import React from 'react';
import { useRouter } from 'expo-router';
import { CardCaptureEntryScreen } from '../../../../screens/immunization/CardCaptureEntryScreen';

export default function CardCaptureRoute(): React.JSX.Element {
  const router = useRouter();

  return (
    <CardCaptureEntryScreen
      onTakePhoto={() =>
        router.push({
          pathname: '/(app)/documents/camera' as any,
          params: { category: 'VACCINATION_CARD' },
        })
      }
      onSelectFile={() =>
        router.push({
          pathname: '/(app)/documents/picker' as any,
          params: { category: 'VACCINATION_CARD' },
        })
      }
    />
  );
}
