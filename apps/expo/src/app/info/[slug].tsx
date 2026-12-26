import { useLocalSearchParams } from 'expo-router';

import { Info } from '@/screens/info';

export default function InfoRoute() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return <Info slug={slug} />;
}
