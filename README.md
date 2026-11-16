# halfplastic ui

Open-source React Native animations, rebuilt from interactions in real apps. You can try every one of them in the app and copy the code.

```
apps/
  expo/      The demo app (Expo SDK 58, Expo Router, Reanimated 4, Gesture Handler 3). Runs in Expo Go.
  website/   Docs and code site (not started yet).
```

## Run the app

```bash
cd apps/expo
npm install
npx expo start      # press i for the iOS simulator, or scan the QR code with Expo Go
```

## Adding an animation

1. Create `apps/expo/src/demos/<slug>/index.tsx` exporting a full-screen component. Keep the folder self-contained (its own `theme.ts`, its own sub-components) so it can be copied out.
2. Register it in `apps/expo/src/demos/registry.ts`.
3. Add its card metadata to `apps/expo/src/data/demos.ts`, with a preview still in `apps/expo/assets/previews/`.

The demo opens full screen at `/demos/<slug>`, with the floating home button laid over it.
