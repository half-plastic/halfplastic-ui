import Svg, { Path } from 'react-native-svg';

const TICKET =
  'M6.25 4.5H17.75A3 3 0 0 1 20.75 7.5V9.9Q20.75 10.25 20.4 10.42A1.7 1.7 0 0 0 20.4 13.58Q20.75 13.75 20.75 14.1V16.5A3 3 0 0 1 17.75 19.5H6.25A3 3 0 0 1 3.25 16.5V14.1Q3.25 13.75 3.6 13.58A1.7 1.7 0 0 0 3.6 10.42Q3.25 10.25 3.25 9.9V7.5A3 3 0 0 1 6.25 4.5Z';

/** Luma's own ticket, traced from the recording (no SF Symbol is close): a plus until it is yours, then a tick. */
export function TicketIcon({ held }: { held: boolean }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Path d={TICKET} />
      <Path d={held ? 'M9.3 12.2L11.2 14.1L14.8 10.1' : 'M12 9.55V14.45M9.55 12H14.45'} />
    </Svg>
  );
}

/** Its Share: an arrow standing clear of a shallow tray. */
export function ShareIcon() {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M7.15 9L12 4.25L16.85 9M12 4.25V15.1M3.55 14.1V16.7A3.4 3.4 0 0 0 6.95 20.1H17.05A3.4 3.4 0 0 0 20.45 16.7V14.1" />
    </Svg>
  );
}
