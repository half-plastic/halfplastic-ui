# The app

The gallery, with every animation in it. Expo SDK 59. It runs in Expo Go, so you don't need a development build.

```bash
npm install
npx expo start
```

Press `i` for the iOS simulator, or scan the QR code with Expo Go on your phone.

## Layout

```
src/
  app/                   routes only
    _layout.tsx          fonts, gesture root, stack
    index.tsx            the gallery (screens/home)
    search.tsx           search (screens/search)
    settings.tsx         hints, card size, links (screens/settings)
    info/[slug].tsx      the sheet behind the "i": who made the original (screens/info)
    demos/[slug].tsx     one demo, full screen, with the floating home button
  screens/               the gallery's own screens
  components/            shared parts: pressable, icon, glass surface, home button, hints
  demos/
    registry.ts          slug to screen
    <slug>/              one folder per demo: theme.ts, data.ts and its parts
  data/
    demos.ts             app, title, description, tags, icon, preview
    filters.ts           the Design, App and Effect groups
    credits.ts           who made the original, with links
    project.ts           the repo's address, and folders not named after their slug
  theme/                 the gallery's colours and fonts
  utils/                 haptics, display corner radius, settings that are kept
assets/
  previews/              the looping recording and first frame of each demo
  icons/                 app icons for the gallery
  <slug>/                a demo's pictures, with a SOURCES.md
scripts/
  credits.mjs            writes docs/credits.md
```

Some folders hold two demos that share an app: `alyx`, `binders-decks`, `corner`, `crouton`, `granola`, `lckdn` and `shop`.

## Good to know

- `gestureEnabled` is off on demo routes. A demo may use the left edge itself (the X drawer does), so the floating home button is the way back.
- Import haptics from `@/utils/haptics`, not from `expo-haptics`, or a button will tick twice.
- Demos that push screens of their own (`district`, `mrmr`) use a small `pushed.tsx` in their folder: a critically damped push of about 480 ms with an edge swipe back, not a router stack.
- Files ending in `.ios.tsx` hold SwiftUI parts from `@expo/ui`. The file without `.ios` is what other platforms get.

## Libraries

- Reanimated 4 with `react-native-worklets`, and Gesture Handler 3
- `@shopify/react-native-skia` for shaders and canvases. Uniforms take shared values directly
- `react-native-keyboard-controller` for motion in step with the keyboard
- `@expo/ui` for SwiftUI sheets, sliders, menus and glass buttons
- `expo-glass-effect`, `expo-blur`, `expo-video`
- `@expo-google-fonts/*` for typefaces. Import one weight (`@expo-google-fonts/fredoka/600SemiBold`) and load it with `useFonts` inside the demo

## Checks

```bash
npx tsc --noEmit
npx expo lint
```

More: [how each animation is built](../../docs/demos.md), [gotchas](../../docs/gotchas.md), [credits](../../docs/credits.md), [adding an animation](../../CONTRIBUTING.md).
