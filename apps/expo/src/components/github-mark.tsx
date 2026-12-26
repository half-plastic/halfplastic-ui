import { Image } from 'expo-image';

import { colors } from '@/theme';

/** GitHub's mark, from their own logo pack (https://brand.github.com/foundations/logo). */
export function GitHubMark({ size = 18, color = colors.text }: { size?: number; color?: string }) {
  return (
    <Image
      source={require('@/assets/images/github.png')}
      style={{ width: size, height: size }}
      tintColor={color}
      contentFit="contain"
      accessible={false}
    />
  );
}
