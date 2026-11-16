import { LinearGradient } from 'expo-linear-gradient';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Path, Rect, LinearGradient as SvgGradient, Stop, Text as SvgText } from 'react-native-svg';

import type { Art, Product } from './data';

/*
 * Packaging drawn in SVG so the demo carries no product photography. Every
 * pack sits in a 100×100 box with a soft floor shadow.
 */

function shade(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (s: number) => {
    const v = (n >> s) & 255;
    const t = amount < 0 ? 0 : 255;
    return Math.round(v + (t - v) * Math.abs(amount));
  };
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

/** Saw-tooth edge between two points along x (horizontal) or y (vertical). */
function teeth(from: number, to: number, at: number, depth: number, axis: 'x' | 'y') {
  const n = Math.max(4, Math.round(Math.abs(to - from) / 3));
  const step = (to - from) / n;
  let d = '';
  for (let i = 1; i <= n; i++) {
    const mid = from + step * (i - 0.5);
    const end = from + step * i;
    d += axis === 'x' ? `L${mid} ${at - depth}L${end} ${at}` : `L${at - depth} ${mid}L${at} ${end}`;
  }
  return d;
}

function Bar({ art }: { art: Art }) {
  const x0 = 28;
  const x1 = 72;
  const y0 = 8;
  const y1 = 92;
  const body = `M${x0} ${y0}${teeth(x0, x1, y0, -2, 'x')}L${x1} ${y1}${teeth(x1, x0, y1, 2, 'x')}Z`;
  const long = art.label.length > 5;
  return (
    <G>
      <Path d={body} fill={art.color} />
      <Rect x={x0} y={y0} width={x1 - x0} height={7} fill="#000" opacity={0.16} />
      <Rect x={x0} y={y1 - 7} width={x1 - x0} height={7} fill="#000" opacity={0.16} />
      <Rect x={x0} y={y0} width={7} height={y1 - y0} fill="#FFF" opacity={0.1} />
      <Path d={`M${x0} 34Q50 26 ${x1} 34L${x1} 18Q50 12 ${x0} 18Z`} fill="#FFF" opacity={0.1} />
      <SvgText x={50} y={27} fontSize={7.5} fontWeight="700" fontStyle="italic" fill={art.accent} textAnchor="middle" transform="rotate(-6 50 27)">
        {art.brand}
      </SvgText>
      <SvgText x={50} y={long ? 46 : 49} fontSize={long ? 7.4 : 14} fontWeight="800" fill="#FFF" textAnchor="middle">
        {art.label}
      </SvgText>
      {/* a broken chunk of chocolate */}
      <G transform="rotate(-8 50 66)">
        <Rect x={37} y={57} width={26} height={16} rx={2} fill="#4A2412" />
        <Rect x={38.5} y={58.5} width={11} height={6} rx={1} fill="#6B3A1E" />
        <Rect x={50.5} y={58.5} width={11} height={6} rx={1} fill="#6B3A1E" />
        <Rect x={38.5} y={65.5} width={11} height={6} rx={1} fill="#6B3A1E" />
        <Rect x={50.5} y={65.5} width={11} height={6} rx={1} fill="#5A2E17" />
      </G>
      <Ellipse cx={58} cy={56} rx={7} ry={3} fill="#7B4A2E" opacity={0.9} />
      <SvgText x={50} y={83} fontSize={4.2} fontWeight="700" fill={art.accent} textAnchor="middle" letterSpacing={0.6}>
        CHOCOLATE
      </SvgText>
      {art.badge && (
        <G transform="rotate(-14 32 15)">
          <Rect x={19} y={10.5} width={27} height={9} rx={2} fill="#FFD23F" />
          <SvgText x={32.5} y={16.4} fontSize={3.8} fontWeight="800" fill={art.color} textAnchor="middle">
            {art.badge}
          </SvgText>
        </G>
      )}
    </G>
  );
}

function Flat({ art }: { art: Art }) {
  const x0 = 5;
  const x1 = 95;
  const y0 = 30;
  const y1 = 68;
  const body = `M${x0} ${y0}L${x1} ${y0}${teeth(y0, y1, x1, -2, 'y')}L${x0} ${y1}${teeth(y1, y0, x0, 2, 'y')}Z`;
  return (
    <G>
      <Path d={body} fill={art.color} />
      <Rect x={x0} y={y0} width={x1 - x0} height={6} fill="#FFF" opacity={0.12} />
      <Rect x={x0} y={y1 - 5} width={x1 - x0} height={5} fill="#000" opacity={0.14} />
      <Ellipse cx={45} cy={48} rx={25} ry={11.5} fill={art.accent} />
      <SvgText x={45} y={52} fontSize={10} fontWeight="900" fontStyle="italic" fill={art.color} textAnchor="middle">
        {art.label}
      </SvgText>
      <SvgText x={82} y={42} fontSize={4.6} fontWeight="700" fill={art.accent} textAnchor="middle">
        {art.brand}
      </SvgText>
      {/* two wafer fingers sliding out */}
      <G transform="rotate(16 74 72)">
        <Rect x={58} y={66} width={34} height={7.5} rx={2} fill="#7A3E1B" />
        <Rect x={58} y={66} width={34} height={2.4} rx={1.2} fill="#9A5A2E" />
        <Rect x={54} y={75} width={34} height={7.5} rx={2} fill="#6B3418" />
        <Rect x={54} y={75} width={34} height={2.4} rx={1.2} fill="#8C4E27" />
      </G>
    </G>
  );
}

function Pouch({ art }: { art: Art }) {
  const x0 = 20;
  const x1 = 80;
  const top = 12;
  const body = `M${x0} ${top}${teeth(x0, x1, top, -2, 'x')}L${x1} ${top}Q${x1 + 4} 55 ${x1 - 1} 88Q50 95 ${x0 + 1} 88Q${x0 - 4} 55 ${x0} ${top}Z`;
  const long = art.label.length > 5;
  return (
    <G>
      <Path d={body} fill={art.color} />
      <Rect x={x0} y={top} width={x1 - x0} height={8} fill="#000" opacity={0.14} />
      <Path d={`M${x0 + 4} 24Q${x0 + 2} 55 ${x0 + 5} 84`} stroke="#FFF" strokeWidth={4} opacity={0.14} fill="none" />
      <SvgText x={50} y={33} fontSize={5} fontWeight="700" fill={art.accent} textAnchor="middle" opacity={0.9}>
        {art.brand}
      </SvgText>
      <SvgText x={50} y={long ? 50 : 52} fontSize={long ? 11 : 15} fontWeight="900" fontStyle="italic" fill={art.accent} textAnchor="middle">
        {art.label}
      </SvgText>
      <Circle cx={40} cy={70} r={8} fill="#5A2E17" />
      <Circle cx={40} cy={68} r={6} fill="#7B4426" />
      <Circle cx={58} cy={73} r={8} fill="#4A2412" />
      <Circle cx={58} cy={71} r={6} fill="#6B3A1E" />
      {art.badge && (
        <G>
          <Circle cx={71} cy={24} r={7} fill="#FFF" />
          <SvgText x={71} y={26} fontSize={5} fontWeight="900" fill={art.color} textAnchor="middle">
            {art.badge}
          </SvgText>
        </G>
      )}
    </G>
  );
}

function Box({ art }: { art: Art }) {
  return (
    <G>
      <Rect x={14} y={38} width={72} height={50} rx={2.5} fill={art.color} />
      <Rect x={14} y={38} width={72} height={8} fill="#000" opacity={0.12} />
      <Rect x={10} y={26} width={80} height={14} rx={2.5} fill={shade(art.color, -0.18)} />
      <Rect x={46} y={26} width={8} height={62} fill={art.accent} />
      <Rect x={14} y={58} width={72} height={6} fill={art.accent} />
      <Ellipse cx={42} cy={21} rx={9} ry={5} fill={art.accent} transform="rotate(-18 42 21)" />
      <Ellipse cx={58} cy={21} rx={9} ry={5} fill={art.accent} transform="rotate(18 58 21)" />
      <Circle cx={50} cy={23} r={3.6} fill={shade(art.accent, -0.2)} />
      <Rect x={20} y={70} width={60} height={12} rx={2} fill="#FFF" opacity={0.92} />
      <SvgText x={50} y={78.4} fontSize={6} fontWeight="800" fontStyle="italic" fill={art.color} textAnchor="middle">
        {art.label}
      </SvgText>
    </G>
  );
}

export const ProductArt = memo(function ProductArt({
  art,
  size,
  shadow = true,
}: {
  art: Art;
  size: number;
  shadow?: boolean;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {shadow && <Ellipse cx={50} cy={95} rx={30} ry={3} fill="#000" opacity={0.12} />}
      {art.kind === 'bar' && <Bar art={art} />}
      {art.kind === 'flat' && <Flat art={art} />}
      {art.kind === 'pouch' && <Pouch art={art} />}
      {art.kind === 'box' && <Box art={art} />}
    </Svg>
  );
});

function isDark(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const l = 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
  return l < 140;
}

/** Four-point sparkle scattered over dark hero backdrops. */
function Sparkles({ width, height, color }: { width: number; height: number; color: string }) {
  const spots = [
    [0.12, 0.2, 7], [0.82, 0.14, 9], [0.9, 0.55, 6], [0.08, 0.62, 8], [0.3, 0.86, 5],
    [0.7, 0.84, 7], [0.55, 0.1, 5], [0.22, 0.42, 4], [0.78, 0.36, 4],
  ];
  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
      {spots.map(([fx, fy, r], i) => {
        const x = fx * width;
        const y = fy * height;
        return (
          <Path
            key={i}
            d={`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`}
            fill={color}
            opacity={0.55}
          />
        );
      })}
    </Svg>
  );
}

/** A grid of chocolate squares, the "close-up" slide. */
function Chunks({ width, height }: { width: number; height: number }) {
  const cell = 46;
  const cols = Math.ceil(width / cell) + 2;
  const rows = Math.ceil(height / cell) + 2;
  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
      <Defs>
        <SvgGradient id="chunk" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#8A4F2B" />
          <Stop offset="1" stopColor="#4A2412" />
        </SvgGradient>
      </Defs>
      <G transform={`rotate(-14 ${width / 2} ${height / 2})`}>
        {Array.from({ length: rows * cols }, (_, i) => {
          const cx = (i % cols) - 1;
          const cy = Math.floor(i / cols) - 1;
          return <Rect key={i} x={cx * cell + 3} y={cy * cell + 3} width={cell - 6} height={cell - 6} rx={5} fill="url(#chunk)" />;
        })}
      </G>
    </Svg>
  );
}

export const HERO_SLIDES = 6;

/** One slide of the product page's image carousel. */
export const HeroSlide = memo(function HeroSlide({
  product,
  index,
  width,
  height,
}: {
  product: Product;
  index: number;
  width: number;
  height: number;
}) {
  const [top, bottom] = product.hero;
  const dark = isDark(top);
  const art = product.art;
  const big = Math.min(width, height) * 0.86;
  const v = index % HERO_SLIDES;
  return (
    <View style={{ width, height, overflow: 'hidden' }}>
      {v === 3 ? (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: '#FFFFFF' }]} />
      ) : (
        <LinearGradient colors={[top, bottom]} style={StyleSheet.absoluteFill} />
      )}
      {v === 2 && <Chunks width={width} height={height} />}
      {dark && v !== 2 && v !== 3 && <Sparkles width={width} height={height} color="#FFD23F" />}
      <View style={[StyleSheet.absoluteFill, styles.center]}>
        {v === 0 && <ProductArt art={art} size={big} />}
        {v === 1 && (
          <View style={{ transform: [{ rotate: '-16deg' }, { scale: 1.12 }] }}>
            <ProductArt art={art} size={big} />
          </View>
        )}
        {v === 2 && (
          <View style={{ transform: [{ rotate: '10deg' }, { translateX: width * 0.18 }, { translateY: height * 0.12 }] }}>
            <ProductArt art={art} size={big * 0.7} />
          </View>
        )}
        {v === 3 && <ProductArt art={art} size={big * 0.92} />}
        {v === 4 && (
          <View>
            <View style={{ position: 'absolute', transform: [{ rotate: '-12deg' }, { translateX: -big * 0.16 }] }}>
              <ProductArt art={art} size={big * 0.8} shadow={false} />
            </View>
            <View style={{ transform: [{ rotate: '8deg' }, { translateX: big * 0.14 }] }}>
              <ProductArt art={art} size={big * 0.8} />
            </View>
          </View>
        )}
        {v === 5 && (
          <View style={{ transform: [{ scale: 1.5 }, { rotate: '-6deg' }] }}>
            <ProductArt art={art} size={big} shadow={false} />
          </View>
        )}
      </View>
    </View>
  );
});

/** The emoji still-life on a categories tile. */
export const TileArt = memo(function TileArt({ emoji, size }: { emoji: string[]; size: number }) {
  const [a, b, c] = emoji;
  return (
    <View style={{ width: size, height: size }}>
      {c && <Text style={[styles.emoji, { fontSize: size * 0.34, left: size * 0.52, top: size * 0.08 }]}>{c}</Text>}
      {b && <Text style={[styles.emoji, { fontSize: size * 0.4, left: size * 0.46, top: size * 0.4 }]}>{b}</Text>}
      <Text style={[styles.emoji, { fontSize: size * 0.5, left: size * 0.06, top: size * 0.18 }]}>{a}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  emoji: { position: 'absolute', includeFontPadding: false },
});
