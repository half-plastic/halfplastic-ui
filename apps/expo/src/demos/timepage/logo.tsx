import type { ColorValue } from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

/** Full-bleed app icon: a month of dots on black, today's page on red. */
export function TimepageLogo({ size }: { size: number; color?: ColorValue }) {
  const dots = [
    [8.9, 18.5], [13.5, 18.5], [18.1, 18.5],
    [4.3, 23.6], [8.9, 23.6], [13.5, 23.6], [18.1, 23.6],
    [4.3, 28.7], [8.9, 28.7], [13.5, 28.7],
  ];
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Path d="M0 0H24V48H0Z" fill="#1F1F1F" />
      <Rect x={24} width={24} height={48} fill="#D7200F" />
      <Line x1={24} y1={24} x2={48} y2={24} stroke="#5E0F08" strokeWidth={1} />
      {dots.map(([x, y]) => (
        <Circle key={`${x}-${y}`} cx={x} cy={y} r={1.9} fill="#fff" />
      ))}
    </Svg>
  );
}
