import { useId, type ReactNode } from 'react';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

/*
 * Alyx's cast, drawn for this demo. Each one is a flat shape with a shade
 * across it, a lighter edge where the light lands, and the same small face.
 */

type P = { size?: number };

const INK = '#23201F';

/** SVG ids are global on some platforms, so every drawing gets its own. */
function useIds() {
  const base = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (name: string) => `${base}${name}`;
}

type FaceProps = { x: number; y: number; gap?: number; r?: number; mood?: 'awake' | 'asleep'; blush?: string };

/** Two eyes and a smile. `x`,`y` is the point between the eyes. */
function Face({ x, y, gap = 6.4, r = 1.35, mood = 'awake', blush }: FaceProps) {
  const e = gap / 2;
  return (
    <G>
      {blush ? (
        <>
          <Ellipse cx={x - e - 1.8} cy={y + 2.5} rx={1.7} ry={1.05} fill={blush} opacity={0.55} />
          <Ellipse cx={x + e + 1.8} cy={y + 2.5} rx={1.7} ry={1.05} fill={blush} opacity={0.55} />
        </>
      ) : null}
      {mood === 'awake' ? (
        <>
          <Circle cx={x - e} cy={y} r={r} fill={INK} />
          <Circle cx={x + e} cy={y} r={r} fill={INK} />
          <Circle cx={x - e + r * 0.35} cy={y - r * 0.4} r={r * 0.32} fill="#fff" />
          <Circle cx={x + e + r * 0.35} cy={y - r * 0.4} r={r * 0.32} fill="#fff" />
        </>
      ) : (
        <Path
          d={`M${x - e - 1.6} ${y - 0.4}q1.6 1.9 3.2 0M${x + e - 1.6} ${y - 0.4}q1.6 1.9 3.2 0`}
          stroke={INK}
          strokeWidth={1}
          strokeLinecap="round"
          fill="none"
        />
      )}
      <Path d={`M${x - 2} ${y + 2.6}q2 2.3 4 0`} stroke={INK} strokeWidth={1.05} strokeLinecap="round" fill="none" />
    </G>
  );
}

function Shade({ id, from, to, across = true }: { id: string; from: string; to: string; across?: boolean }) {
  return (
    <LinearGradient id={id} x1="0" y1="0" x2={across ? '1' : '0.15'} y2={across ? '0.25' : '1'}>
      <Stop offset="0" stopColor={from} />
      <Stop offset="1" stopColor={to} />
    </LinearGradient>
  );
}

function Steam({ d, color = '#F3D9A4' }: { d: string; color?: string }) {
  return <Path d={d} stroke={color} strokeWidth={1.9} strokeLinecap="round" fill="none" />;
}

/**
 * The mascot: a clear cup of milky coffee, very pleased with itself. The
 * coffee's surface is its own ellipse seen through the rim, which is what
 * makes the cup read as glass.
 */
export function Mascot({ size = 90 }: P) {
  const id = useIds();
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id={id('coffee')} x1="0" y1="0" x2="1" y2="0.12">
          <Stop offset="0" stopColor="#C08C57" />
          <Stop offset="0.42" stopColor="#9A6432" />
          <Stop offset="0.86" stopColor="#6B3D14" />
          <Stop offset="1" stopColor="#5C320E" />
        </LinearGradient>
        <LinearGradient id={id('top')} x1="0" y1="0" x2="1" y2="0.2">
          <Stop offset="0" stopColor="#A06A33" />
          <Stop offset="1" stopColor="#D09A5B" />
        </LinearGradient>
        <LinearGradient id={id('glass')} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#F1EFE6" />
          <Stop offset="0.5" stopColor="#D9D6C9" />
          <Stop offset="1" stopColor="#B9B5A5" />
        </LinearGradient>
        <LinearGradient id={id('inner')} x1="0" y1="0" x2="1" y2="0.3">
          <Stop offset="0" stopColor="#CFCCBE" />
          <Stop offset="1" stopColor="#EFEDE4" />
        </LinearGradient>
        <ClipPath id={id('rim')}>
          <Ellipse cx={50} cy={20} rx={37.5} ry={9.4} />
        </ClipPath>
      </Defs>
      {/* glass */}
      <Path d="M9 20C9 20 16 74 18.4 84.5C20.4 93.4 34 97.4 50 97.4S79.6 93.4 81.6 84.5C84 74 91 20 91 20Z" fill={`url(#${id('glass')})`} opacity={0.94} />
      {/* coffee */}
      <Path d="M13.4 24C15.5 40 19.4 66 21.2 76C22.6 84.4 36 88.2 50 88.2S77.4 84.4 78.8 76C80.6 66 84.5 40 86.6 24C80 33 65 34 50 34S20 33 13.4 24Z" fill={`url(#${id('coffee')})`} />
      {/* a soft shine down the lit side */}
      <Path d="M18.6 38C20 50 22.6 64 24.4 73" stroke="#E6BE8E" strokeWidth={3.4} strokeLinecap="round" opacity={0.42} fill="none" />
      {/* rim: inside wall, surface, lip */}
      <Ellipse cx={50} cy={20} rx={41} ry={12} fill={`url(#${id('inner')})`} />
      <G clipPath={`url(#${id('rim')})`}>
        <Ellipse cx={50} cy={28.6} rx={35.6} ry={11.4} fill={`url(#${id('top')})`} />
      </G>
      <Ellipse cx={50} cy={20} rx={39.4} ry={10.7} fill="none" stroke="#EDEBE2" strokeWidth={3.6} />
      <Path d="M12 23.4C20 31.6 36 32.6 50 32.6S80 31.6 88 23.4" stroke="#FFFFFF" strokeWidth={1.1} strokeLinecap="round" opacity={0.75} fill="none" />
      {/* face */}
      <Path d="M27 52.5C28.6 45.6 37 45.4 39.6 51.8M60.4 51.8C63 45.4 71.4 45.6 73 52.5" stroke="#331B0A" strokeWidth={4} strokeLinecap="round" fill="none" />
      <Path d="M38.6 59.4C38 58 39 57 40.6 57.4C46.6 58.8 53.4 58.8 59.4 57.4C61 57 62 58 61.4 59.4C60.4 68.6 56 74 50 74S39.6 68.6 38.6 59.4Z" fill="#331B0A" />
      <Path d="M42.4 68.6C44 64.8 56 64.8 57.6 68.6C55.8 71.6 53.2 73 50 73S44.2 71.6 42.4 68.6Z" fill="#F2606A" />
    </Svg>
  );
}

export function HeartFace({ size = 22, asleep = true }: P & { asleep?: boolean }) {
  const id = useIds();
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Defs>
        <Shade id={id('a')} from="#FF7434" to="#EE4A0C" />
      </Defs>
      <Path d="M16 29.4C11 25.4 2 19 2 11.2C2 6.6 5.3 3.4 9.3 3.4C12.2 3.4 14.7 5 16 7.6C17.3 5 19.8 3.4 22.7 3.4C26.7 3.4 30 6.6 30 11.2C30 19 21 25.4 16 29.4Z" fill={`url(#${id('a')})`} />
      <Path d="M5.6 10.4C5.8 8 7.4 6.6 9.4 6.6" stroke="#FFC3A3" strokeWidth={1.5} strokeLinecap="round" fill="none" opacity={0.8} />
      <Face x={16} y={12.6} gap={8.4} mood={asleep ? 'asleep' : 'awake'} />
    </Svg>
  );
}

export function StarFace({ size = 22 }: P) {
  const id = useIds();
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Defs>
        <Shade id={id('a')} from="#5AD2F4" to="#1BA9D8" />
      </Defs>
      <Path
        d="M16 4.2L19.7 11.4L27.7 12.7L22 18.4L23.2 26.4L16 22.8L8.8 26.4L10 18.4L4.3 12.7L12.3 11.4Z"
        fill={`url(#${id('a')})`}
        stroke={`url(#${id('a')})`}
        strokeWidth={4.4}
        strokeLinejoin="round"
      />
      <Face x={16} y={14.2} gap={7} blush="#FF9DB0" />
    </Svg>
  );
}

/** Asleep, with a mug: the bedtime step. */
export function MoonFace({ size = 22 }: P) {
  const id = useIds();
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Defs>
        <Shade id={id('a')} from="#7CC6FF" to="#2E8FE8" />
        <Shade id={id('b')} from="#4FCB62" to="#2B9A41" />
      </Defs>
      <Path d="M19.6 3.2C12.6 1.6 3.2 7 3.2 16.6C3.2 24.4 9.4 29.6 16.4 29.6C21.4 29.6 25.6 27 27.6 23C20 24.6 13.4 19.4 14 12.2C14.3 8.4 16.4 5 19.6 3.2Z" fill={`url(#${id('a')})`} />
      <Path d="M6.4 17.4q1.5 1.7 3 0M12.4 21.6q1.5 1.7 3 0" stroke={INK} strokeWidth={1.1} strokeLinecap="round" fill="none" />
      <Path d="M9 22.4q1.4 1.7 3 0.8" stroke={INK} strokeWidth={1.05} strokeLinecap="round" fill="none" />
      <Path d="M24.4 5.4C24.8 8.2 25.8 9.2 28.4 9.7C25.8 10.2 24.8 11.2 24.4 14C24 11.2 23 10.2 20.4 9.7C23 9.2 24 8.2 24.4 5.4Z" fill="#8FD2FF" />
      <Path d="M27 19.8h1.2a2.3 2.3 0 0 1 0 4.6h-1.6" stroke="#2B9A41" strokeWidth={1.5} fill="none" />
      <Path d="M18 18.4H27.6V22.6A4.8 4.6 0 0 1 18 22.6Z" fill={`url(#${id('b')})`} />
      <Ellipse cx={22.8} cy={18.5} rx={4.8} ry={1.1} fill="#7A4A22" />
    </Svg>
  );
}

/** A cup and saucer: the limit step. */
export function TeacupFace({ size = 22 }: P) {
  const id = useIds();
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Defs>
        <Shade id={id('a')} from="#FFF6E2" to="#E9D3AC" />
      </Defs>
      <Ellipse cx={14.6} cy={25.2} rx={12.8} ry={3.2} fill="#D9C197" />
      <Ellipse cx={14.6} cy={24.3} rx={12.8} ry={3} fill="#FBEBCB" />
      <Path d="M23.4 11.4C28 9.8 30.4 12 29.6 15C28.8 17.8 25.6 18.6 22.6 18" stroke="#EBD6B0" strokeWidth={2.2} fill="none" />
      <Path d="M4.4 9H24.8C24.8 18.6 21.4 24.4 14.6 24.4S4.4 18.6 4.4 9Z" fill={`url(#${id('a')})`} />
      <Ellipse cx={14.6} cy={9} rx={10.2} ry={2.6} fill="#FFF8EA" />
      <Ellipse cx={14.6} cy={9.3} rx={8.6} ry={1.8} fill="#7B4A24" />
      <Face x={14.6} y={14.8} gap={6} blush="#FFB08A" />
    </Svg>
  );
}

/** The takeaway cup. */
export function ToGoCup({ size = 34 }: P) {
  const id = useIds();
  return (
    <Svg width={size * 0.8} height={size} viewBox="0 0 32 40">
      <Defs>
        <Shade id={id('y')} from="#FFD24A" to="#EFA911" />
        <Shade id={id('g')} from="#4CC257" to="#23923A" />
        <Shade id={id('l')} from="#9A5C36" to="#673717" />
        <ClipPath id={id('c')}>
          <Path d="M4.6 14H27.4L25 36.6A2 2 0 0 1 23 38.4H9A2 2 0 0 1 7 36.6Z" />
        </ClipPath>
      </Defs>
      <Steam d="M15 1.6C18.8 1.6 21 4 20.4 7.6" />
      <G clipPath={`url(#${id('c')})`}>
        <Rect x={0} y={12} width={32} height={28} fill={`url(#${id('y')})`} />
        <Rect x={0} y={19.6} width={32} height={11.6} fill={`url(#${id('g')})`} />
        <Path d="M7 13L9.6 38.4" stroke="#fff" strokeWidth={2} opacity={0.22} />
      </G>
      <Path d="M6.4 8.4H25.6A1.4 1.4 0 0 1 27 9.8V12H5V9.8A1.4 1.4 0 0 1 6.4 8.4Z" fill="#A9683E" />
      <Rect x={2} y={11.4} width={28} height={4.6} rx={2.1} fill={`url(#${id('l')})`} />
      <Face x={16} y={23.6} gap={7.4} />
    </Svg>
  );
}

/** Iced, with a straw. */
export function IcedCup({ size = 34 }: P) {
  const id = useIds();
  return (
    <Svg width={size * 0.72} height={size} viewBox="0 0 28.8 40">
      <Defs>
        <Shade id={id('y')} from="#FBC765" to="#E08E1C" />
        <Shade id={id('g')} from="#52C75C" to="#27983D" />
        <ClipPath id={id('c')}>
          <Path d="M2.6 11H26.2L23.8 36.8A1.8 1.8 0 0 1 22 38.4H6.8A1.8 1.8 0 0 1 5 36.8Z" />
        </ClipPath>
      </Defs>
      <Steam d="M15.4 12V5.6C15.4 3.6 17 2.6 19.6 2.2" color="#F6E3BC" />
      <G clipPath={`url(#${id('c')})`}>
        <Rect width={30} height={40} fill={`url(#${id('y')})`} />
        <Rect x={5.4} y={13.6} width={6.6} height={6.6} rx={1.6} fill="#FFF1D2" opacity={0.75} transform="rotate(-14 8.7 16.9)" />
        <Rect x={15.6} y={13} width={7} height={7} rx={1.6} fill="#FFF1D2" opacity={0.62} transform="rotate(16 19 16.5)" />
        <Rect y={21} width={30} height={10.8} fill={`url(#${id('g')})`} />
        <Path d="M5.2 11L7.4 38.4" stroke="#fff" strokeWidth={1.8} opacity={0.28} />
      </G>
      <Rect x={1.4} y={9.4} width={26} height={2.8} rx={1.4} fill="#F8D48D" />
      <Face x={14.4} y={24.6} gap={6.8} />
    </Svg>
  );
}

export function Beans({ size = 34 }: P) {
  const id = useIds();
  const bean = (x: number, y: number, turn: number) => (
    <G transform={`translate(${x} ${y}) rotate(${turn})`}>
      <Ellipse cx={0} cy={0} rx={7.6} ry={9.2} fill={`url(#${id('a')})`} />
      <Path d="M-4.6 -5.4C-3.6 -6.8 -2 -7.6 -0.4 -7.6" stroke="#DDA27A" strokeWidth={1.1} strokeLinecap="round" fill="none" opacity={0.75} />
      <Path d="M0.6 -8.8C-1.4 -6 1.8 -4.2 0.4 -0.8" stroke="#5E3015" strokeWidth={1.3} strokeLinecap="round" fill="none" />
      <Face x={0} y={2} gap={6.2} r={1.2} />
    </G>
  );
  return (
    <Svg width={size} height={size} viewBox="0 0 40 42">
      <Defs>
        <Shade id={id('a')} from="#BF7C50" to="#834A26" />
      </Defs>
      {bean(9.4, 17.4, -10)}
      {bean(28.4, 10.8, 14)}
      {bean(22, 31.4, 24)}
    </Svg>
  );
}

export function Teapot({ size = 34 }: P) {
  const id = useIds();
  return (
    <Svg width={size * 1.52} height={size} viewBox="0 0 60.8 40">
      <Defs>
        <RadialGradient id={id('b')} cx="0.36" cy="0.28" r="0.85">
          <Stop offset="0" stopColor="#6BD873" />
          <Stop offset="0.55" stopColor="#43BE50" />
          <Stop offset="1" stopColor="#259239" />
        </RadialGradient>
        <Shade id={id('s')} from="#3DB64B" to="#1F8533" />
      </Defs>
      <Steam d="M50.6 7.6C50.4 4.4 52.2 2.6 55.4 2.8" />
      <Path d="M15.6 30.6C7 28 1.6 21.4 2.8 16.2C3.8 12 9.4 12.6 14.4 18.8" stroke={`url(#${id('s')})`} strokeWidth={3.8} strokeLinecap="round" fill="none" />
      <Path d="M42 32C50 31.6 50.2 26 51 19.6C51.4 15.6 53.4 12.2 57.8 9.6C58.8 9 58.4 8 57.2 8C51 8 47.4 10.8 46.4 15.6C45.6 19.4 44.6 21 40.6 21.4Z" fill={`url(#${id('s')})`} />
      <Path d="M11.6 27C11.6 17.6 19 10.6 28.8 10.6S46 17.6 46 27C46 34.8 38.8 39 28.8 39S11.6 34.8 11.6 27Z" fill={`url(#${id('b')})`} />
      <Ellipse cx={28.8} cy={12} rx={10.8} ry={4} fill="#5FD36B" />
      <Path d="M18 12A10.8 4 0 0 0 39.6 12" stroke="#2C9D40" strokeWidth={0.9} fill="none" opacity={0.7} />
      <Circle cx={28.8} cy={6} r={3} fill="#4CC65A" />
      <Circle cx={27.9} cy={5} r={0.9} fill="#B9F2BF" />
      <Face x={28.8} y={23.4} gap={10} r={1.8} blush="#FFB3A0" />
    </Svg>
  );
}

export function EnergyCan({ size = 34 }: P) {
  const id = useIds();
  const arm = (flip: boolean) => (
    <G transform={flip ? 'translate(51 0) scale(-1 1)' : undefined}>
      <Path
        d="M14.8 26C9.8 27.4 3 26.4 1.4 23.4C0 20.6 1.6 12 4.4 7.6C5.4 5.6 9.4 4.4 11.2 6.4C13 8.4 12.4 11.8 10.4 13C9.4 13.6 8.8 16.6 9 18.6C10.6 16.6 13 16 14.8 16.6Z"
        fill={`url(#${id('arm')})`}
      />
      <Path d="M5.4 8.8C6.6 7.6 8.2 7.8 8.6 9M7.4 11.4C8.4 10 10 10 10.8 11M9 18.6C8.8 20.6 9.8 22 11.4 22.4" stroke="#B9713A" strokeWidth={0.9} strokeLinecap="round" fill="none" />
    </G>
  );
  return (
    <Svg width={size * 1.27} height={size} viewBox="0 0 51 40">
      <Defs>
        <Shade id={id('can')} from="#2F8FE6" to="#0E5CAB" />
        <Shade id={id('arm')} from="#FFCB92" to="#E79F5E" across={false} />
        <LinearGradient id={id('tin')} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#E9EAEE" />
          <Stop offset="0.5" stopColor="#B8BAC3" />
          <Stop offset="1" stopColor="#8C8F9A" />
        </LinearGradient>
      </Defs>
      {arm(false)}
      {arm(true)}
      <Path d="M16 34H35L33.4 38.2C32 39.4 19 39.4 17.6 38.2Z" fill={`url(#${id('tin')})`} />
      <Path d="M14.4 6.6C14.4 5.4 36.6 5.4 36.6 6.6V34.4C36.6 36.8 14.4 36.8 14.4 34.4Z" fill={`url(#${id('can')})`} />
      <Path d="M17.4 8.4V34" stroke="#9BD0FF" strokeWidth={1.7} strokeLinecap="round" opacity={0.5} />
      <Ellipse cx={25.5} cy={5} rx={10.8} ry={2.7} fill={`url(#${id('tin')})`} />
      <Ellipse cx={25.5} cy={4.7} rx={8.6} ry={1.7} fill="#9EA1AC" />
      <Path d="M18.6 10.4L22.4 12.3L18.6 13.8M32.4 10.4L28.6 12.3L32.4 13.8" stroke={INK} strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Path d="M25.5 13.4C28.4 13.4 29.6 15.6 29.4 18C29.2 19.6 21.8 19.6 21.6 18C21.4 15.6 22.6 13.4 25.5 13.4Z" fill={INK} />
      <Path d="M22.8 18.2C23.4 16.6 27.6 16.6 28.2 18.2C27.4 19.2 23.6 19.2 22.8 18.2Z" fill="#F2606A" />
      <Path d="M30.4 20L19.8 28.2H24.6L20.6 35L31 26.8H26.4Z" fill="#FFCC1F" stroke="#FFCC1F" strokeWidth={0.8} strokeLinejoin="round" />
    </Svg>
  );
}

export function Soda({ size = 34 }: P) {
  const id = useIds();
  return (
    <Svg width={size * 0.62} height={size} viewBox="0 0 24.8 40">
      <Defs>
        <Shade id={id('a')} from="#F4614A" to="#C92F1E" />
        <LinearGradient id={id('lid')} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#F0F0F3" />
          <Stop offset="1" stopColor="#ABACB5" />
        </LinearGradient>
      </Defs>
      <Path d="M13.4 10V6L19.6 1.6" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Path d="M13.4 10V6L19.6 1.6" stroke="#E4432F" strokeWidth={2} strokeDasharray="2 2.2" fill="none" />
      <Path d="M1.8 11.4H23L20.4 37A1.8 1.8 0 0 1 18.6 38.6H6.2A1.8 1.8 0 0 1 4.4 37Z" fill={`url(#${id('a')})`} />
      <Path d="M4.2 13L6.4 37" stroke="#fff" strokeWidth={1.7} opacity={0.26} />
      {[
        [6.6, 16], [18.8, 15.6], [17.4, 27.6], [7.6, 30.4], [14.4, 34.6], [19.4, 22.6],
      ].map(([x, y]) => (
        <Circle key={`${x}`} cx={x} cy={y} r={0.75} fill="#FFB3A2" opacity={0.85} />
      ))}
      <Ellipse cx={12.4} cy={11} rx={11.4} ry={2.7} fill={`url(#${id('lid')})`} />
      <Ellipse cx={12.4} cy={10.4} rx={9.4} ry={1.7} fill="#C9CAD2" />
      <Face x={12.4} y={20.2} gap={7} />
    </Svg>
  );
}

/** Pencil and paper: the last step. */
export function NoteFace({ size = 22 }: P) {
  const id = useIds();
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Defs>
        <Shade id={id('p')} from="#FFF9E6" to="#F2E3B4" />
      </Defs>
      <Rect x={11} y={3.6} width={18} height={24} rx={3} fill={`url(#${id('p')})`} transform="rotate(5 20 15)" />
      <Path d="M15.6 8.6L25 9.4" stroke="#7CC98B" strokeWidth={1.8} strokeLinecap="round" />
      <Face x={20} y={15.4} gap={7} />
      <G transform="rotate(-12 6 16)">
        <Rect x={3.6} y={6} width={4.8} height={17} fill="#FFC531" />
        <Rect x={3.6} y={3.6} width={4.8} height={3.6} rx={1.2} fill="#5CBF6E" />
        <Path d="M3.6 23H8.4L6 28.4Z" fill="#E9C79A" />
      </G>
    </Svg>
  );
}

/** The pale mug and clock that hang behind "Last Call". */
export function LastCallArt() {
  const id = useIds();
  return (
    <Svg width={64} height={58} viewBox="0 0 64 58">
      <Defs>
        <Shade id={id('m')} from="#FFE9AE" to="#F6D27C" />
        <Shade id={id('c')} from="#C6DAFF" to="#9FBDF8" />
      </Defs>
      <Path d="M12 8C9 5.4 12 3 9.6 0.6M20 7C17.6 4.6 20 2.6 18 0.6" stroke="#F8DEA0" strokeWidth={1.8} strokeLinecap="round" fill="none" />
      <Path d="M26 14C33 12 34.6 23 26 23.6" stroke="#F8DC95" strokeWidth={3} fill="none" />
      <Path d="M2.4 13.4L25 10.6C26.6 20 26 30.6 17.6 31.8C8.8 33 3.6 26 2.4 13.4Z" fill={`url(#${id('m')})`} />
      <G opacity={0.55}>
        <Face x={14.4} y={19} gap={8} />
      </G>
      <Circle cx={49} cy={40} r={11.4} fill={`url(#${id('c')})`} />
      <Path d="M49.6 33V40.4H45" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Circle cx={51.6} cy={11.6} r={3.4} fill="#FF5319" />
    </Svg>
  );
}

/** A yellow moon with its z's. */
export function SleepyMoon({ size = 34, letters = true }: P & { letters?: boolean }) {
  const id = useIds();
  return (
    <Svg width={size} height={size} viewBox="0 0 34 34">
      <Defs>
        <Shade id={id('a')} from="#FFDF94" to="#F5B846" />
      </Defs>
      <Path d="M10.6 12.6C5.6 14 2.4 18 2.4 22.8C2.4 28.4 7 32.4 12.6 32.4C17.2 32.4 21 29.8 22.4 26.2C16 27.6 9.4 21.4 10.6 12.6Z" fill={`url(#${id('a')})`} />
      {letters ? (
        <Path
          d="M16 15.4H21L16 21H21M23 9.6H27L23 14H27M17.4 2H23.4L17.4 8.6H23.4"
          stroke="#FFD27A"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      ) : null}
    </Svg>
  );
}

/** Apple-ish heart for the mock Health tile. */
export function HealthHeart({ size = 36 }: P) {
  const id = useIds();
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Defs>
        <LinearGradient id={id('a')} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FF5C9A" />
          <Stop offset="1" stopColor="#FF2B21" />
        </LinearGradient>
      </Defs>
      <Path d="M16 29C11 25.2 2 19 2 11.4C2 6.8 5.4 3.6 9.4 3.6C12.2 3.6 14.6 5 16 7.4C17.4 5 19.8 3.6 22.6 3.6C26.6 3.6 30 6.8 30 11.4C30 19 21 25.2 16 29Z" fill={`url(#${id('a')})`} />
    </Svg>
  );
}

/** The green apple beside "Caffeine" on the mock Health sheet. */
export function AppleOutline({ size = 26 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 26 26" fill="none">
      <Path
        d="M13 8.2C11.4 7.2 9.8 6.8 8.2 7.2C5.2 7.9 3.8 10.6 4 13.8C4.3 18.6 7 23 9.8 23C11 23 11.8 22.4 13 22.4S15 23 16.2 23C19 23 21.7 18.6 22 13.8C22.2 10.6 20.8 7.9 17.8 7.2C16.2 6.8 14.6 7.2 13 8.2Z"
        stroke="#34C267"
        strokeWidth={1.9}
        strokeLinejoin="round"
      />
      <Path d="M13.2 5.6C13.4 3.4 14.8 2 17 1.8" stroke="#34C267" strokeWidth={1.9} strokeLinecap="round" />
      <Path d="M10.8 13.4V16.4M15.2 13.4V16.4" stroke="#34C267" strokeWidth={1.7} strokeLinecap="round" />
    </Svg>
  );
}

/** Which drawing stands for which drink. */
export const drinkArt = {
  beans: Beans,
  togo: ToGoCup,
  iced: IcedCup,
  teapot: Teapot,
  can: EnergyCan,
  soda: Soda,
} satisfies Record<string, (p: P) => ReactNode>;
