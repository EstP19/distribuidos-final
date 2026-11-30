import { Redirect } from 'expo-router';
import { Platform } from 'react-native';
import GrowthHistoryRoute from './history';

export default function GrowthRoute() {
  return Platform.OS === 'web' ? <Redirect href="/(app)/(tabs)/growth" /> : <GrowthHistoryRoute />;
}
