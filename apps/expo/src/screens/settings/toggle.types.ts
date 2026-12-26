export type ToggleProps = {
  /** Read out by VoiceOver; not shown, the row says it. */
  label: string;
  value: boolean;
  onChange: (next: boolean) => void;
};
