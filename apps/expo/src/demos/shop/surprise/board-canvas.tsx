import { Canvas, ClipOp, createPicture, FilterMode, MipmapMode, Picture, Skia, TileMode } from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import { Easing, interpolate, useDerivedValue } from 'react-native-reanimated';

import { cellCentre, collectionAt } from './board-map';
import { drawSnow } from './snow';
import { BALL, card, DIM, DIVE, GLASS, GLOBE, GLOBE_UP, NEAR } from './theme';
import { CLOCK_START, type Board } from './use-board';
import { CELL, type Kit } from './use-kit';

/** Below this the board is the shader's; between the two the one fades into the other. */
const WALL_FROM = Math.log(0.5);
const WALL_FULL = Math.log(0.4);
/** The wall is flat above the first and a ball below the second. */
const FLAT = Math.log(0.37);
const ROUND = Math.log(0.24);
/** How far a collection's card grows on its way out of sight. */
const CLOSE_UP = Math.log(2.5);

const smooth = (a: number, b: number, x: number) => {
  'worklet';
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const EASE = Easing.inOut(Easing.quad);

/** How much of the evening shows: 0 on the white board, 1 around the globe. */
export const eveningAt = (zoom: number) => {
  'worklet';
  return 1 - smooth(Math.log(0.16), Math.log(0.325), zoom);
};

export function BoardCanvas({ board, kit }: { board: Board; kit: Kit }) {
  const { width: W, height: H } = useWindowDimensions();
  const { focusX, focusY, zoom, hop, roll, squash, time, since, dim, picked, press, pressed, quiet, dive } = board;

  const children = useMemo(
    () => [
      kit.sheet.makeShaderOptions(TileMode.Clamp, TileMode.Clamp, FilterMode.Linear, MipmapMode.None),
      kit.mark.makeShaderOptions(TileMode.Decal, TileMode.Decal, FilterMode.Linear, MipmapMode.None),
      (kit.sky ?? kit.sheet).makeShaderOptions(TileMode.Clamp, TileMode.Clamp, FilterMode.Linear, MipmapMode.None),
    ],
    [kit],
  );

  const canGlobe = kit.effect !== null && kit.sky !== null;

  const picture = useDerivedValue(() =>
    createPicture(
      (canvas) => {
        'worklet';
        const inside = Math.min(1, dive.get() / DIVE.board);
        if (inside >= 1) return;
        const z = zoom.get();
        const s0 = Math.exp(z);
        // Drawn once, a couple of pixels of it, as soon as there is a board: the first use of a shader takes a moment.
        const warming = time.get() === CLOCK_START;
        const wall = canGlobe ? 1 - smooth(WALL_FULL, WALL_FROM, z) : 0;

        if (wall < 1) {
          const e = EASE(inside);
          const s = s0 * Math.exp(CLOSE_UP * e);
          const pick = picked.get();
          const target = cellCentre(pick.c, pick.r);
          const camX = focusX.get() + (target.x - focusX.get()) * e;
          const camY = focusY.get() + (target.y - focusY.get()) * e;
          const mine = 1 - smooth(0.42, 0.94, inside);
          const rest = (1 - smooth(0.2, 0.64, inside)) * (1 - DIM * dim.get());
          const words = 1 - quiet.get() * (1 - smooth(Math.log(0.55), Math.log(0.88), z));
          const near = smooth(-0.35, 0, z) * (1 - e);
          const held = press.get();
          const hold = pressed.get();
          const faces = kit.faces.get();

          const halfW = W / 2 / s;
          const halfH = H / 2 / s;
          const c0 = Math.ceil((camX - halfW - card.w * 0.55) / card.pitchX);
          const c1 = Math.floor((camX + halfW + card.w * 0.55) / card.pitchX);
          const image = Skia.Paint();
          image.setAntiAlias(true);
          const full = Skia.XYWHRect(-card.w / 2, -card.h / 2, card.w, card.h);
          const shape = Skia.RRectXY(full, card.radius, card.radius);
          const over = Skia.XYWHRect(-card.w / 2 - 1, -card.h / 2 - 1, card.w + 2, card.h + 2);
          const veil = Skia.Paint();

          canvas.save();
          canvas.translate(W / 2, H / 2);
          canvas.scale(s, s);
          canvas.translate(-camX, -camY);
          for (let c = c0; c <= c1; c++) {
            const drop = cellCentre(c, 0).y;
            const r0 = Math.ceil((camY - halfH - card.h * 0.55 - drop) / card.pitchY);
            const r1 = Math.floor((camY + halfH + card.h * 0.55 - drop) / card.pitchY);
            for (let r = r0; r <= r1; r++) {
              const isMine = c === pick.c && r === pick.r;
              const isHeld = held > 0 && c === hold.c && r === hold.r;
              const alpha = (isMine ? mine : rest) * (isHeld ? 1 - 0.42 * held : 1);
              if (alpha < 0.01) continue;
              const x = c * card.pitchX;
              const y = r * card.pitchY + drop;
              const away = Math.hypot((x - camX) * s, (y - camY) * s * 0.8);
              const grown = (1 + NEAR * near * (1 - smooth(20, 165, away))) * (isHeld ? 1 - 0.085 * held : 1);
              const i = collectionAt(c, r);

              canvas.save();
              canvas.translate(x, y);
              canvas.scale(grown, grown);
              canvas.save();
              canvas.clipRRect(shape, ClipOp.Intersect, true);
              // Shrinking, only cards that were already on the screen keep their large picture: sending thirty
              // new ones to the GPU at once is a stutter, and at that size and speed nobody sees the difference.
              const sharp = s > 0.98 || (quiet.get() > 0 ? s > 0.55 : s > 0.5 && Math.abs(x - camX) < W / 2 + card.w * 0.4 && Math.abs(y - camY) < H / 2 + card.h * 0.4);
              const face = sharp ? faces[i] : null;
              if (face) {
                canvas.drawImageRectOptions(face, Skia.XYWHRect(0, 0, face.width(), face.height()), full, FilterMode.Linear, MipmapMode.None, image);
              } else {
                const from = Skia.XYWHRect((i % 8) * CELL.w + 1, Math.floor(i / 8) * CELL.h + 1, CELL.w - 2, CELL.h - 2);
                canvas.drawImageRectOptions(kit.sheet, from, full, FilterMode.Linear, MipmapMode.None, image);
              }
              canvas.restore();

              if (words > 0.01 && s > 0.3) {
                const text = kit.words[i];
                const left = -card.w / 2 + card.inset;
                const top = card.h / 2 - 12 - text.titleHeight;
                if (words < 1) {
                  const layer = Skia.Paint();
                  layer.setAlphaf(words);
                  canvas.saveLayer(layer, Skia.XYWHRect(-card.w / 2, top - 20, card.w, card.h / 2 - top + 20));
                }
                text.title.paint(canvas, left, top);
                text.kind.paint(canvas, left, top - text.kindHeight - 1.6);
                if (words < 1) canvas.restore();
              }
              // On a plain page, fading a card and laying the page's colour over it are the same thing, and this needs no layer.
              if (alpha < 0.99) {
                veil.setColor(Float32Array.of(0.988, 0.988, 0.988, 1 - alpha));
                canvas.drawRect(over, veil);
              }
              canvas.restore();
            }
          }
          canvas.restore();
        }

        if ((wall > 0 || warming) && canGlobe && kit.effect) {
          const bend = warming ? 1 : 1 - smooth(ROUND, FLAT, z);
          const curve = (Math.exp(GLOBE) / BALL) * bend;
          const evening = eveningAt(z);
          const midX = W / 2;
          const midY = H / 2 - GLOBE_UP * (1 - smooth(GLOBE, FLAT, z));
          const paint = Skia.Paint();
          paint.setShader(
            kit.effect.makeShaderWithChildren(
              [W, H, midX, midY, focusX.get(), focusY.get(), s0, curve, evening, hop.get(), roll.get(), squash.get(), time.get()],
              children,
            ),
          );
          paint.setAlphaf(warming ? 0.01 : wall);
          canvas.drawRect(warming ? Skia.XYWHRect(W / 2, 0, 2, 2) : Skia.XYWHRect(0, 0, W, H), paint);

          if (kit.snow && (evening > 0.3 || warming)) {
            const near = Math.exp(z - GLOBE);
            drawSnow(canvas, kit.snow, {
              time: time.get(),
              since: since.get(),
              width: W,
              height: H,
              x: midX,
              y: midY,
              radius: (curve > 0 ? Math.min(s0 / curve, 900) : 900) * GLASS,
              near: Math.pow(near, 0.8),
              alpha: warming ? 0.004 : interpolate(evening, [0.3, 1], [0, 1]),
            });
          }
        }
      },
      Skia.XYWHRect(0, 0, W, H),
    ),
  );

  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none" colorSpace="srgb">
      <Picture picture={picture} />
    </Canvas>
  );
}
