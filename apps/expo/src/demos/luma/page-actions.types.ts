export type PageActionsProps = {
  /** False: a circle with Share. True: a capsule with the ticket and Share. */
  expanded: boolean;
  /**
   * On screen at all. The pill is mounted with its page (building a SwiftUI
   * host mid-flight stalls the zoom) and shown once the page is big enough.
   */
  shown: boolean;
  /** You already hold a ticket: its plus becomes a tick. */
  ticket: boolean;
  onPass: () => void;
  onShare: () => void;
};

export const ACTION = 44;
export const ACTIONS_WIDE = 88;

/** The stretch and its reverse, fitted to the recording frame by frame: there in a third of a second, no visible bounce. */
export const STRETCH = { response: 0.33, dampingFraction: 0.82 } as const;
/** The ticket comes up just behind the moving edge. Going back it is gone at once, before the glass closes. */
export const TICKET_IN = { delay: 0.02, duration: 0.2 } as const;
