# halfplastic ui

Open-source React Native animations, rebuilt from interactions in real apps. You can try every one of them in the app and copy the code.

## Where this comes from

- **[Make It Animated](https://makeitanimated.dev/)** is the product model. It's a free demo app that shows real-app interactions, but the code behind them is paid. Our gallery started as a close copy of its home screen: dark list, tilted app icons, phone mockups with squircle corners, and a floating home button over full-screen demos. Reference screenshots and a screen recording are in `make-it-animated/`.
- **[rnmotion](https://rnmotion.dev/)** ([repo](https://github.com/SchroederNathan/react-native-motion)) is the open-source model. It keeps a monorepo with an app and a website side by side, but it has no app you can install and try. Links are in `rnmotion.txt`.

halfplastic ui takes the Make It Animated experience and publishes the code like rnmotion. The website hasn't been started; all the work so far is in the app.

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

## Demos so far

| Slug | App | What it shows |
| --- | --- | --- |
| `x-drawer` | X | Side drawer. The screen's corners follow the device's display radius, so the drawer looks seamless. |
| `apple-wallet` | Apple Wallet | Placeholder: a static screenshot for now. |
| `chatgpt` | ChatGPT | Keyboard-synced composer, a liquid-glass effort slider over the keyboard, a message flight animation, and streamed replies. |
| `blinkit` | Blinkit | Categories home with a liquid-glass header, category listing, and a product card pager that snaps to full screen. |
| `district` | District | Movie cards that play their trailer (`expo-video`), language sheet, showtimes, and a pinch-to-zoom seat map. |
| `mrmr` | mrmr: local communities | The owner's own app. Chats list, Pinterest-style swipeable group rooms running entirely on the UI thread, group details, and DMs. Uses a flat design to match the original. Its `data.ts` holds placeholder data until the real data arrives. |
| `tenten` | ten ten | Onboarding with keyboard-synced pushes, popping dialogs, an OTP screen, and the walkie-talkie home with a profile sheet. |

## How the demos are built

- **Match the real app.** Copy colours, type sizes and icons from same-device screenshots. Use the real logos for gallery icons, in `apps/expo/assets/icons/`.
- **No backend.** Everything is local state, so motion should run with no loading states: animate on the UI thread, mount lazily, and trigger haptics at detents.
- **Expo Go only.** Use only the native modules Expo Go bundles. Install dependencies with `npx expo install`. Run `npx tsc --noEmit` and `npx expo lint` before calling anything done.
- **Libraries in use:**
  - Reanimated 4 with `react-native-worklets` (`scheduleOnRN`, `scheduleOnUI`)
  - Gesture Handler 3
  - `react-native-keyboard-controller`, for frame-synced keyboard motion
  - `@expo/ui`: the universal `BottomSheet`, plus SwiftUI glass `Button`s in `.ios.tsx` files
  - `expo-glass-effect`, `expo-blur`, `expo-video`
- **Pattern for stacks inside a demo:** demos that need screen pushes inside them (District, mrmr) use their own `pushed.tsx`. It's a critically damped push of about 480 ms with an edge-swipe back, rather than a router stack.

### Gotchas we hit

- A worklet can't capture a native-backed object, for example `scheduleOnRN(Keyboard.dismiss)`. Wrap the call in a plain module-level function instead.
- An `@expo/ui` `Host` with `alignSelf: 'stretch'` inside a row-direction parent gets zero width.
- Metro doesn't pick up newly added `.ios.tsx` files until you run `npx expo start --clear`.
- The React Compiler lint rule flags impure calls like `Date.now()` during render. Create the value in an event handler or a data helper instead.
- The iOS simulator uses the hardware keyboard by default, so the software keyboard rarely appears. Check keyboard-driven motion on a real device.
