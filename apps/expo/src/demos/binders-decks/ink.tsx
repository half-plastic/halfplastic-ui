import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';

import type { Ink } from './data';
import { INK_COLOR } from './theme';

/** Pointy-top hexagon inscribed in a `size` box, as an SVG path. */
function hex(size: number, inset = 0) {
  const c = size / 2;
  const r = c - inset;
  const pts = [0, 1, 2, 3, 4, 5].map((i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${(c + r * Math.cos(a)).toFixed(2)},${(c + r * Math.sin(a)).toFixed(2)}`;
  });
  return `M${pts.join('L')}Z`;
}

/** The cost in its inkwell: a dark hexagon, ringed in gold when the card can be inked. */
export function CostHex({ cost, inkable, size = 20 }: { cost: number; inkable: boolean; size?: number }) {
  return (
    <Svg width={size} height={size}>
      <Path d={hex(size, 0.5)} fill={inkable ? '#D9B56A' : '#6B6B72'} />
      <Path d={hex(size, 2.2)} fill="#1C1B20" />
      <SvgText
        x={size / 2}
        y={size / 2 + size * 0.19}
        fill="#FFFFFF"
        fontSize={size * 0.54}
        fontWeight="700"
        textAnchor="middle">
        {cost}
      </SvgText>
    </Svg>
  );
}

/** The card's ink as a cut gem in the ink's colour. */
export function InkGem({ ink, size = 20 }: { ink: Ink; size?: number }) {
  const colour = INK_COLOR[ink];
  return (
    <Svg width={size} height={size}>
      <Path d={hex(size, 0.5)} fill={colour} />
      <Path d={hex(size, size * 0.26)} fill="rgba(255,255,255,0.28)" />
      <Path d={hex(size, size * 0.36)} fill={colour} />
      <Circle cx={size * 0.39} cy={size * 0.34} r={size * 0.07} fill="rgba(255,255,255,0.75)" />
    </Svg>
  );
}

/** The lore diamond. */
export function LorePip({ size = 12, color = '#FFFFFF' }: { size?: number; color?: string }) {
  const c = size / 2;
  return (
    <Svg width={size} height={size}>
      <Path d={`M${c},0.5L${size - 1.5},${c}L${c},${size - 0.5}L1.5,${c}Z`} fill={color} />
    </Svg>
  );
}
