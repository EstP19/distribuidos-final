import { Redirect } from 'expo-router';

export default function ExploreRedirect() {
  return <Redirect href={'/(app)/(tabs)/growth' as any} />;
}
