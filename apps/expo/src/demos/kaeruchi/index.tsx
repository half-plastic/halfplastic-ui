import {
  AlphaType,
  Canvas,
  ColorType,
  createPicture,
  Fill,
  FilterMode,
  Group,
  ImageShader,
  MipmapMode,
  Rect,
  Shader,
  Skia,
  usePictureAsTexture,
  type SkImage,
} from '@shopify/react-native-skia';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useRef, useState } from 'react';
import { PixelRatio, StyleSheet, useWindowDimensions, View } from 'react-native';
import {
  SensorType,
  useAnimatedReaction,
  useAnimatedSensor,
  useDerivedValue,
  useFrameCallback,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { Pressable } from '@/components/pressable';
import { DISPLAY_CORNER_RADIUS } from '@/utils/display-corner-radius';
import { tapHaptic } from '@/utils/haptics';
import { paintFrame, paintShell } from './case';
import {
  BANNER_TIME,
  compose,
  HOP_TIME,
  ITEMS,
  makeLcd,
  NEVER,
  settle,
  SOUND,
  TASKS,
  TRAVEL,
  VISIBLE,
  WIPE_TIME,
  type Cues,
  type Lcd,
  type Panel,
} from './lcd';
import { caseEffect, glassEffect, pearlEffect } from './shaders';
import { BASE_H, BUTTONS, COLS, DOT, LCD_H, LCD_W, ROWS, SWAY, SWAY_AT, TICK, WELL_R } from './theme';

/** The demo opens on the second half of the wipe, as the kitchen comes up. */
const OPENS_AT = -0.46;
const START: Panel = { selected: 0, top: 0, done: [false, false, false, false, true], sound: true };
const CUES: Cues = { hop: NEVER, wipe: OPENS_AT - WIPE_TIME / 2, banner: OPENS_AT + WIPE_TIME / 2, label: 'KITCHEN', grown: 0 };

const NEAREST = { filter: FilterMode.Nearest, mipmap: MipmapMode.None } as const;
const DOTS_INFO = { width: COLS, height: ROWS, alphaType: AlphaType.Opaque, colorType: ColorType.Gray_8 };

const PRESS = { duration: 55 };
const RELEASE = { mass: 1, stiffness: 1500, damping: 34 };

/**
 * Sizes the case so that one LCD pixel is a whole number of the phone's own,
 * which keeps the grid between them even. What is left over goes into the
 * case: it is a little wider or taller round the same glass.
 */
function useLayout() {
  const { width, height } = useWindowDimensions();
  return useMemo(() => {
    const ratio = PixelRatio.get();
    const fits = Math.min(width / 390, height / 840) * DOT * ratio;
    const whole = Math.floor(fits + 1e-3);
    // On the smallest screens rounding down would waste too much of it.
    const dot = whole > fits * 0.9 ? whole : fits;
    /** Phone pixels per layout unit. */
    const scale = dot / DOT;
    const w = (width * ratio) / scale;
    const h = (height * ratio) / scale;
    const snap = (v: number) => Math.round(v * scale) / scale;
    return {
      ratio,
      dot,
      scale,
      w,
      h,
      corner: ((DISPLAY_CORNER_RADIUS || 40) * ratio) / scale,
      lcdLeft: snap((w - LCD_W) / 2 + 0.3),
      lcdTop: snap(195 + (h - BASE_H) / 2),
    };
  }, [width, height]);
}

const wrap = (i: number) => (i + ITEMS) % ITEMS;

/** Moves the list only as far as it takes to show the chosen row. */
function choose(panel: Panel, selected: number): Panel {
  const top = Math.min(Math.max(panel.top, selected - VISIBLE + 1), selected);
  return { ...panel, selected, top };
}

/**
 * Kaeruchi: a virtual pet in a pink handheld. The whole screen is one canvas.
 * The case is painted once and lit by a shader every frame; the LCD is a
 * hundred by a hundred and fifty-six bytes that a worklet redraws thirty
 * times a second, handed to a second shader as a tiny picture.
 */
export function KaeruchiScreen() {
  const layout = useLayout();
  const { ratio, dot, scale, w, h, corner, lcdLeft, lcdTop } = layout;

  const [panel, setPanel] = useState(START);
  const latest = useRef(START);

  const clock = useSharedValue(OPENS_AT);
  const lean = useSharedValue(0);
  const shown = useSharedValue(START);
  const cues = useSharedValue(CUES);
  const lcd = useSharedValue<Lcd | null>(null);
  const due = useSharedValue(OPENS_AT);
  const dots = useSharedValue<SkImage | null>(null);

  const size = useMemo(() => ({ width: Math.ceil(w * scale), height: Math.ceil(h * scale) }), [w, h, scale]);
  const art = useMemo(() => {
    const parts = { w, h, corner, lcdTop };
    const bounds = Skia.XYWHRect(0, 0, size.width, size.height);
    return {
      shell: createPicture((canvas) => {
        canvas.scale(scale, scale);
        paintShell(canvas, parts);
      }, bounds),
      frame: createPicture((canvas) => {
        canvas.scale(scale, scale);
        paintFrame(canvas, parts);
      }, bounds),
    };
  }, [w, h, corner, lcdTop, scale, size]);
  const shell = usePictureAsTexture(art.shell, size);
  const frame = usePictureAsTexture(art.frame, size);

  // The canvas goes up once both pictures and the first LCD frame are there.
  const [ready, setReady] = useState(false);
  useAnimatedReaction(
    () => shell.get() !== null && frame.get() !== null && dots.get() !== null,
    (now, before) => {
      if (now && !before) scheduleOnRN(setReady, true);
    },
  );

  // Tilting the phone moves the light. Without a sensor it only sways.
  const gravity = useAnimatedSensor(SensorType.GRAVITY);
  const tilt = useSharedValue(0);

  useFrameCallback((info) => {
    const dt = Math.min(0.1, (info.timeSincePreviousFrame ?? 0) / 1000);
    const time = clock.get() + dt;
    clock.set(time);

    const pull = gravity.sensor.get().x / 9.81;
    tilt.set(tilt.get() + (Math.max(-1, Math.min(1, pull * 2)) - tilt.get()) * Math.min(1, dt * 9));
    lean.set(Math.max(-1.3, Math.min(1.3, Math.cos((2 * Math.PI * (time - SWAY_AT)) / SWAY) + tilt.get())));

    if (time < due.get()) return;
    due.set(Math.max(due.get() + TICK, time));
    let glass = lcd.get();
    if (!glass) {
      glass = makeLcd();
      lcd.set(glass);
    }
    compose(glass.want, time, shown.get(), cues.get());
    if (settle(glass) || dots.get() === null) {
      const last = dots.get();
      dots.set(Skia.Image.MakeImage(DOTS_INFO, Skia.Data.fromBytes(glass.shown), COLS));
      last?.dispose();
    }
  });

  const caseUniforms = useDerivedValue(() => ({
    uLean: lean.get(),
    uScale: scale,
    uSize: [w, h],
    uCorner: corner,
    uSlot: [w / 2, lcdTop - 6 + (LCD_H + 10.5) / 2, LCD_W / 2 + 6, (LCD_H + 10.5) / 2],
  }));
  const glassUniforms = useDerivedValue(() => ({ uLean: lean.get(), uDot: dot }));

  const show = (next: Panel) => {
    latest.current = next;
    setPanel(next);
    scheduleOnUI(() => {
      'worklet';
      shown.set(next);
    });
  };

  const step = (by: number) => {
    const now = latest.current;
    show(choose(now, wrap(now.selected + by)));
  };

  const confirm = () => {
    const now = latest.current;
    if (now.selected === SOUND) {
      show({ ...now, sound: !now.sound });
    } else if (now.selected === TRAVEL) {
      scheduleOnUI(() => {
        'worklet';
        const time = clock.get();
        const c = cues.get();
        if (time < c.wipe + WIPE_TIME) return;
        cues.set({ ...c, wipe: time, banner: time + WIPE_TIME, label: 'KITCHEN' });
      });
    } else {
      const done = now.done.map((d, i) => (i === now.selected ? !d : d));
      show({ ...now, done });
      const ticked = done[now.selected];
      const all = done.every(Boolean);
      scheduleOnUI(() => {
        'worklet';
        const time = clock.get();
        const c = cues.get();
        if (!ticked) cues.set({ ...c, hop: NEVER, banner: c.label === 'LEVEL 2!' ? time - BANNER_TIME : c.banner });
        else if (all) cues.set({ ...c, hop: time, banner: time, label: 'LEVEL 2!', grown: time + HOP_TIME });
        else cues.set({ ...c, hop: time });
      });
    }
  };

  const item = panel.selected;
  const count = panel.done.filter(Boolean).length;
  const chosen = item < TASKS.length ? TASKS[item] : item === TRAVEL ? 'GO TO MEADOW' : panel.sound ? 'SOUND ON' : 'SOUND OFF';
  const state = item < TASKS.length ? (panel.done[item] ? ', done' : ', not done') : '';
  const said = chosen.toLowerCase();

  const actions = [
    { label: 'Next', hint: 'Moves down the list', act: () => step(1) },
    {
      label: item < TASKS.length ? `${panel.done[item] ? 'Untick' : 'Tick'} ${said}` : item === TRAVEL ? 'Go to meadow' : `Turn sound ${panel.sound ? 'off' : 'on'}`,
      hint: undefined,
      act: confirm,
    },
    { label: 'Previous', hint: 'Moves up the list', act: () => step(-1) },
  ];
  const left = useSharedValue(0);
  const middle = useSharedValue(0);
  const right = useSharedValue(0);
  const presses = [left, middle, right];

  /** Layout units to points. */
  const pt = scale / ratio;

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <View style={[StyleSheet.absoluteFill, DISPLAY_CORNER_RADIUS === 0 && styles.rounded]}>
        {ready ? (
          <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
            {/* Inside, everything is in the phone's own pixels. */}
            <Group transform={[{ scale: 1 / ratio }]}>
              <Fill>
                <Shader source={caseEffect} uniforms={caseUniforms}>
                  <ImageShader image={shell} fit="none" sampling={NEAREST} />
                  <ImageShader image={frame} fit="none" sampling={NEAREST} />
                </Shader>
              </Fill>
              <Group
                transform={[{ translateX: lcdLeft * scale }, { translateY: lcdTop * scale }]}
                clip={Skia.RRectXY(Skia.XYWHRect(0, 0, LCD_W * scale, LCD_H * scale), 9 * scale, 9 * scale)}>
                <Rect x={0} y={0} width={LCD_W * scale} height={LCD_H * scale}>
                  <Shader source={glassEffect} uniforms={glassUniforms}>
                    <ImageShader image={dots} fit="none" sampling={NEAREST} />
                  </Shader>
                </Rect>
              </Group>
              {BUTTONS.map((b, i) => (
                <Pearl
                  key={b.x}
                  x={(w / 2 + b.x - WELL_R) * scale}
                  y={(h - b.up - WELL_R) * scale}
                  scale={scale}
                  lean={lean}
                  press={presses[i]}
                />
              ))}
            </Group>
          </Canvas>
        ) : null}
      </View>

      <View
        accessible
        accessibilityRole="text"
        accessibilityLiveRegion="polite"
        accessibilityLabel={`Pip, level ${count === TASKS.length ? 2 : 1}. ${count} of ${TASKS.length} tasks done today. Chosen: ${said}${state}.`}
        style={{ position: 'absolute', left: lcdLeft * pt, top: lcdTop * pt, width: LCD_W * pt, height: LCD_H * pt }}
      />
      {BUTTONS.map((b, i) => (
        <Key
          key={b.x}
          label={actions[i].label}
          hint={actions[i].hint}
          onAct={actions[i].act}
          press={presses[i]}
          x={(w / 2 + b.x) * pt}
          y={(h - b.up) * pt}
          radius={WELL_R * pt}
        />
      ))}
    </View>
  );
}

type PearlProps = { x: number; y: number; scale: number; lean: SharedValue<number>; press: SharedValue<number> };

function Pearl({ x, y, scale, lean, press }: PearlProps) {
  const uniforms = useDerivedValue(() => ({ uLean: lean.get(), uPress: press.get(), uScale: scale }));
  const size = WELL_R * 2 * scale;
  return (
    <Group transform={[{ translateX: x }, { translateY: y }]}>
      <Rect x={0} y={0} width={size} height={size}>
        <Shader source={pearlEffect} uniforms={uniforms} />
      </Rect>
    </Group>
  );
}

type KeyProps = {
  label: string;
  hint?: string;
  onAct: () => void;
  press: SharedValue<number>;
  x: number;
  y: number;
  radius: number;
};

/**
 * The touchable over a pearl. Like the real thing it acts as it goes down,
 * not when it comes back up, so it ticks then too (and `Pressable` stays
 * quiet on release). VoiceOver has no finger to put down, only a press.
 */
function Key({ label, hint, onAct, press, x, y, radius }: KeyProps) {
  const acted = useRef(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      onPressIn={() => {
        acted.current = true;
        press.set(withTiming(1, PRESS));
        tapHaptic();
        onAct();
      }}
      onPressOut={() => press.set(withSpring(0, RELEASE))}
      onPress={() => {
        if (!acted.current) onAct();
        acted.current = false;
      }}
      style={{ position: 'absolute', left: x - radius, top: y - radius, width: radius * 2, height: radius * 2, borderRadius: radius }}
    />
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  rounded: { borderRadius: 40, overflow: 'hidden' },
});
