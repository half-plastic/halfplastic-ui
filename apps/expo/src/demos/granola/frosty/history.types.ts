import type { Chat } from './data';

export type HistoryProps = {
  open: boolean;
  /** Nothing is moving: a good time to get ready. */
  warm: boolean;
  /** The sheet is on its way out. */
  onClose: () => void;
  onPick: (chat: Chat) => void;
};
