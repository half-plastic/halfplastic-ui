# Gotchas

Things that went wrong while building these animations, and what fixed them. They were found with Expo SDK 59, Reanimated 4, Gesture Handler 3 and Skia 2.14, mostly on iOS in Expo Go. File names are relative to [`apps/expo/src/demos`](../apps/expo/src/demos).

- [Worklets and Reanimated](#worklets-and-reanimated)
- [Springs and timing](#springs-and-timing)
- [Gestures](#gestures)
- [Liquid glass](#liquid-glass)
- [Blur](#blur)
- [3D](#3d)
- [Skia and shaders](#skia-and-shaders)
- [SwiftUI through @expo/ui](#swiftui-through-expoui)
- [Sheets and the keyboard](#sheets-and-the-keyboard)
- [Maps](#maps)
- [iOS and Expo Go](#ios-and-expo-go)
- [Tooling](#tooling)

## Worklets and Reanimated

- **A worklet can't capture a native-backed object**, for example `scheduleOnRN(Keyboard.dismiss)`. Wrap the call in a plain module-level function instead.
- **An animated style that never updates.** Reanimated only re-runs an animated style for the shared values it can see in that worklet itself. If the style calls a helper worklet and only the helper reads them, the style runs once and then freezes, with no warning. Compute the shared part in a `useDerivedValue` and read that, or pass the values in as arguments (`places/card.tsx`).
- **"Property 'ROWS' doesn't exist".** A module constant used only as a worklet's default parameter (`function f(end = ROWS)`) isn't captured, and the app dies as soon as it runs on the UI thread. Read it in the function's body, or write the number.
- **A crash with no red box.** An error thrown in a `useFrameCallback` takes all of Expo Go down. Wrap the body in a `try` and send the message to React to see it.
- **Helpers defined inside a worklet.** Don't define a helper that captures nothing inside a worklet (`const within = (v) => …` in a gesture's callback). The React Compiler lifts it out to the top of the file as an ordinary function, and Expo Go dies when the worklet calls it. Write it at the top level with its own `'worklet'` (`yapa/index.tsx`).
- **A worklet can't call itself by name from inside an animation's callback.** The constant isn't there yet when it is captured, and Expo Go dies the moment the callback runs. For a loop, use `withRepeat` as the last step of a `withSequence` (`run` in `spotify/use-song.ts`).

## Springs and timing

- **Springs that feel too quick.** Reanimated's `{ duration, dampingRatio }` springs get most of the way there in about half their stated duration, which reads as snappy next to a native app. To match SwiftUI's `.smooth` pacing, give mass, stiffness and damping instead (`binders-decks/gallery/motion.ts`).
- **A view that sits still for a few frames before it moves.** An animation started in the same tick as a React state change waits for that commit. If something has to change on screen in the exact frame a move begins (a tile emptying as its card lifts off), drive it from a shared value, and start the move a frame after the commit.
- **A swallowed start.** A Skia shader is compiled the first time it is drawn, and a picture goes to the GPU the first time it is shown. Both take long enough to swallow the start of an animation. Draw two pixels of it, almost clear, as soon as the screen is up (`warming` in `shop/surprise/board-canvas.tsx`), and don't let thirty new pictures appear in one frame.

## Gestures

- **No velocity at the end.** A gesture's `onFinalize` carries no velocity. Keep the last `velocityX` from `onUpdate` in a shared value if you need it at release.
- **A drag that stops half-way.** A view that unmounts, or gets `pointerEvents="none"`, while a finger is dragging it never hears the release, and whatever it was moving stops there. Keep a back-swipe's edge listening until the page is quite gone (`corner/profile/index.tsx`).
- **A swipe that ends in a tap.** A Gesture Handler pan doesn't cancel an RN `Pressable` it started on, so a swipe can press the row under the finger. Note in a shared value that the pan activated and ignore the press (`swiped` in `alyx/log-sheet.tsx`).

## Liquid glass

- **Don't fade a parent of a `GlassView` with opacity.** The glass switches off, and other glass on screen can blink with it. It does not always come back when the opacity returns to 1 either, which shows up as a glass panel that is sometimes missing. Hide it by scale, or bring a tinted layer up over it.
- **To bring a `GlassView` in gently**, mount it with `glassEffectStyle` `'none'` and switch to `'regular'` with `animate: true`.
- **`accessibilityElementsHidden` on a view inside a `GlassView` has no effect.** Its buttons stay in the accessibility tree. Switch each button off itself: `accessible={false}`, no role or label (`Button` in `cosmos/bar.tsx`).

## Blur

- **`filter: [{ blur }]` does nothing on iOS here.** React Native keeps it behind a flag that Expo Go leaves off. To blur content in and out, lay a `BlurView` over it and animate its `intensity` (`Haze` in `alyx/bits.tsx`).
- **A `BlurView` laid out while its screen is still being pushed can stay stuck at full strength.** Mount it once the push has finished (`alyx/bits.tsx`).
- **A stuck `BlurView` starts over as soon as its `intensity` changes**, by however little. If one matters, change it by a tenth each time it comes on screen and when the app returns from the background (`FROST` in `granola/frosty/pane.tsx`).
- **A blur you didn't ask for.** iOS lays a blur along the top of a scroll view that reaches under the status bar. If the rows should run clean to the top of the glass, start the list a good way above it (`OVER` in `timepage/timeline.tsx`) and the blur goes with it.

## 3D

- **Half of a tilted view is missing.** A view tilted with `perspective` and `rotateX` or `rotateY` is depth-sorted against its siblings, so the half leaning away gets sliced off behind the page. Wrap it in a plain, untransformed parent (`collapsable={false}`) to flatten it.
- **A tilted view goes blurry.** Never scale a parent of a view that is tilted with `perspective`. iOS redraws the 3D view at 1x under a scaled ancestor, so it is blurred for as long as the scale is anything but 1. Moving the parent is fine. In `binders-decks` the row of big cards is only ever moved, and the card drops its perspective when it lies flat, which is when the gallery shows the whole screen scaled down.
- **A box in 3D needs no 3D transforms if you skip perspective.** Each face is a rectangle sheared by a 2D `matrix` (`binders-decks/gallery/box.tsx`). That also avoids the depth sorting above.

## Skia and shaders

- **Hundreds of moving sprites**: use Skia's `Atlas` with `useRSXformBuffer`. It is one draw call, with positions set in a worklet. Hide the canvas until your clock starts, because every sprite begins at the origin.
- **`SkPath` has no `setFillType` any more** (Skia 2.14). To cut a hole, wind the inner shape the other way round (`outside` in `kaeruchi/case.ts`).
- **A canvas that goes blank.** A Skia `Canvas` that draws only once goes blank if its parent is flattened and then isn't. A plain `View` with nothing but a position is folded away by React Native until it gets, say, `accessibilityElementsHidden`, and the canvas is moved without being redrawn. Give that parent `collapsable={false}` (`goat/store.tsx`).
- **Colours that don't match.** Skia's `Canvas` is Display P3 by default, so a shader's plain RGB numbers come out more saturated than the same colour in a style. Pass `colorSpace="srgb"` to match (`goat/lights.tsx`).
- **Slow full-screen shaders.** Noise is what makes them slow. If the noise doesn't move, draw it once into a small image and hand that to the shader (`paintSky` in `shop/surprise/use-kit.ts`). The snow globe went from 20 to 60 frames a second in the simulator.

## SwiftUI through @expo/ui

- **A `Host` with `alignSelf: 'stretch'` inside a row-direction parent gets zero width.**
- **Don't mount a SwiftUI `Host` while something is animating.** Building it stalls the UI thread for a few frames, long enough to freeze a zoom half-way. Mount it with the screen and hide it with a SwiftUI `opacity` modifier instead (the glass pill on Luma's event page).
- **SwiftUI's stepped `Slider` leaves out its tick marks.** Lay your own behind the `Host` and the glass thumb still bends them (`crouton/controls.ios.tsx`).
- **An SF Symbol's tint can't be animated.** To recolour icons and text together, use them as a `MaskedView` mask over an animated fill (`psst/index.tsx`).

## Sheets and the keyboard

- **Don't blur a text field before opening a system sheet over it.** iOS takes the keyboard down with the sheet and brings it back as the sheet leaves. A `focus()` of your own while the sheet is still there is ignored (`granola/frosty/index.tsx`).
- **A floating system sheet (any height but full) is laid out as wide as the screen and then drawn at 0.96**, and the bottom safe area is added to the height you ask for. Lay its contents out for the full width, a little large (`shop/cart-sheet.tsx`).
- **iOS drops a sheet's dimming only if the background stays touchable**: `presentationBackgroundInteraction('enabled')`. Then you can dim as much or as little as you like yourself (`shop/dim.tsx`).

## Maps

- **`react-native-maps` with Apple Maps never calls `onMapLoaded`.** Use `onMapReady`.
- **On Android it is Google Maps.** That works in Expo Go, but a published build needs a Google Maps API key.
- **Recolouring Apple's map.** A `Polygon` is drawn over Apple's streets but under its labels and your markers, so one that covers everything tints the map, and one per park recolours the parks (`corner/search/map.tsx`).
- Reanimated styles work on the views inside a `Marker`.
- MapKit fits `initialRegion` inside the safe area, so you see a little more than you asked for.
- `appleLogoInsets` and `legalLabelInsets` keep Apple's logo and legal link clear of a sheet.

## iOS and Expo Go

- **On iOS 27 inside Expo Go nothing can hide the status bar.** The app-level call does nothing there, and the per-screen `statusBarHidden` option crashes because Expo Go's Info.plist opts out of it.
- **The simulator uses the hardware keyboard by default**, so the software keyboard rarely appears. Check keyboard-driven motion on a real device.

## Tooling

- **Metro doesn't pick up newly added `.ios.tsx` files** until you run `npx expo start --clear`.
- **Fast Refresh keeps state and shared values**, which can make a fresh change look broken. Relaunch the app before trusting what you see.
- **The React Compiler lint rule flags impure calls** like `Date.now()` during render. Create the value in an event handler or a data helper instead.
