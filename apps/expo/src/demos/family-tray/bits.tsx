import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { QR, type Token } from './data';
import { ft } from './theme';

/** Ether's diamond, white on near-black. */
function Eth({ size, onDark }: { size: number; onDark: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 44 44">
      <Circle cx={22} cy={22} r={22} fill={onDark ? '#232225' : '#1D1B20'} />
      <Path d="M22 7.6 L30.4 21.8 L22 26.7 L13.6 21.8 Z" fill="#FFFFFF" />
      <Path d="M22 7.6 L30.4 21.8 L22 18 Z" fill="#CFCDD6" />
      <Path d="M22 29 L30.4 24.1 L22 36 L13.6 24.1 Z" fill="#FFFFFF" />
    </Svg>
  );
}

/** A token's round logo, with the network's badge when it has one. */
export function TokenLogo({ token, size = 44, onDark = false }: { token: Token; size?: number; onDark?: boolean }) {
  return (
    <View style={{ width: size, height: size }}>
      {token.art === 'eth' ? (
        <Eth size={size} onDark={onDark} />
      ) : (
        <Image source={token.art} style={{ width: size, height: size, borderRadius: size / 2 }} contentFit="cover" transition={0} />
      )}
      {token.base ? (
        <View style={styles.badge}>
          <View style={styles.badgeDisc}>
            <View style={styles.badgeBar} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

/** The owner's avatar: a skull on red. */
export function You({ size = 37 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 37 37">
      <Circle cx={18.5} cy={18.5} r={18.5} fill={ft.avatar} />
      <Path
        d="M18.5 9.2c-5.5 0-9.4 3.5-9.4 8.3 0 2.7 1.2 4.7 3 6 .5.4.7.8.7 1.4v1.2c0 1 .7 1.7 1.7 1.7h8c1 0 1.7-.7 1.7-1.7v-1.2c0-.6.2-1 .7-1.4 1.8-1.3 3-3.3 3-6 0-4.8-3.9-8.3-9.4-8.3Z"
        fill="#FFFFFF"
      />
      <Circle cx={14.7} cy={18.4} r={2.3} fill={ft.avatar} />
      <Circle cx={22.3} cy={18.4} r={2.3} fill={ft.avatar} />
      <Path d="M18.5 21.2l1.3 2.2h-2.6Z" fill={ft.avatar} />
    </Svg>
  );
}

export function Blob({ colors, size = 44 }: { colors: [string, string]; size?: number }) {
  const id = `b${colors[0].slice(1)}`;
  return (
    <Svg width={size} height={size} viewBox="0 0 44 44">
      <Defs>
        <LinearGradient id={id} x1="0.1" y1="0" x2="0.9" y2="1">
          <Stop offset="0" stopColor={colors[0]} />
          <Stop offset="1" stopColor={colors[1]} />
        </LinearGradient>
      </Defs>
      <Circle cx={22} cy={22} r={22} fill={`url(#${id})`} />
    </Svg>
  );
}

const N = QR.length;
const isFinder = (x: number, y: number) => (y < 7 && (x < 7 || x >= N - 7)) || (y >= N - 7 && x < 7);
const DOTS = QR.flatMap((row, y) => [...row].flatMap((c, x) => (c === '1' && !isFinder(x, y) ? [{ x, y }] : [])))
  .map(({ x, y }) => `M${x + 0.08} ${y + 0.5}a.42 .42 0 1 0 .84 0a.42 .42 0 1 0 -.84 0`)
  .join('');

/** The code drawn as dots, with rounded eyes, the way Family draws its own. */
export function QrCode({ size, color = ft.ink }: { size: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${N} ${N}`}>
      <Path d={DOTS} fill={color} />
      {[
        [0, 0],
        [N - 7, 0],
        [0, N - 7],
      ].map(([x, y]) => (
        <Rect key={`${x}-${y}`} x={x + 0.5} y={y + 0.5} width={6} height={6} rx={1.9} fill="none" stroke={color} strokeWidth={1} />
      ))}
      {[
        [2, 2],
        [N - 5, 2],
        [2, N - 5],
      ].map(([x, y]) => (
        <Rect key={`${x}-${y}`} x={x} y={y} width={3} height={3} rx={0.95} fill={color} />
      ))}
    </Svg>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    right: -3,
    bottom: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: ft.shape,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeDisc: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 2.5,
    borderColor: '#1652F0',
    justifyContent: 'center',
  },
  badgeBar: { width: 7, height: 2.5, backgroundColor: '#1652F0' },
});
