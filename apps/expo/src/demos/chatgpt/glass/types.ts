import type { ReactNode } from 'react';

export type GlassCircleProps = {
  size: number;
  onPress: () => void;
  label: string;
  children?: ReactNode;
};

export type ChatActionsProps = {
  /** false: a circle with the temporary-chat icon. true: a pill with new-chat and more. */
  expanded: boolean;
  onTemporaryChat: () => void;
  onNewChat: () => void;
  onMore: () => void;
};
