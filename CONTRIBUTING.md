# Contributing

Fixes, new animations and corrections to credits are all welcome. For a new animation, open an issue first if you are not sure it fits.

## Set up

```bash
cd apps/expo
npm install
npx expo start
```

Everything has to run in Expo Go, so only use native modules that Expo Go includes. Add packages with `npx expo install <package>`, which picks the version that matches the SDK.

## Add an animation

Paths are relative to `apps/expo`. `<slug>` is a short name in lower case with hyphens.

1. **Build the screen** in `src/demos/<slug>/index.tsx`, as a full-screen component. Keep its colours, data and parts in the same folder (`theme.ts`, `data.ts`), so the folder can be copied out. On the first screen, its own back or close button should leave the demo.
2. **Register it** in `src/demos/registry.ts`. It then opens at `/demos/<slug>`, with the floating home button over it.
3. **Add its card** to `src/data/demos.ts`: app, title, description, tags, icon and preview. If the home button covers something you need, set `homeAt`.
4. **Add its groups** to `src/data/filters.ts`, by design and by effect.
5. **Credit the maker** in `src/data/credits.ts`, under the app's name: who made it, the store page, the site, X. Say so if it is a concept and not a released app.
6. **If the folder isn't named after the slug**, add it to `src/data/project.ts`.
7. **Record a preview** (below).
8. **Write it up** in [docs/demos.md](docs/demos.md): what it does, how it is built, key files. If something cost you an afternoon, add it to [docs/gotchas.md](docs/gotchas.md).
9. **Update the credits page**, from the root of the repo:

   ```bash
   node apps/expo/scripts/credits.mjs
   ```

10. **Add its picture** to the grid in the [README](README.md). [docs/media/README.md](docs/media/README.md) has the sizes.

### The preview

Two files in `assets/previews`:

- `<slug>.mp4`: a loop of 5 to 15 seconds, 460 x 1000, 60 frames a second, no sound, under about 1 MB. It should end where it starts.
- `<slug>.webp`: its first frame.

```bash
ffmpeg -i recording.mov -an -vf "scale=460:1000,fps=60" -c:v libx264 -crf 24 -pix_fmt yuv420p -movflags +faststart <slug>.mp4
ffmpeg -i <slug>.mp4 -frames:v 1 first.png
cwebp -q 85 first.png -o <slug>.webp
```

Look through the recording before you add it. It should show no real names, messages, addresses or notifications.

## Rules

- **No SVG.** No `.svg` files, no `react-native-svg`, and no pictures or logos drawn as vector paths, in Skia either. Some older demos have them from before this rule. For interface icons use `Icon` from `@/components/icon`.
- **Real pictures, with sources.** Use photographs and image files, freely licensed ones where you can. List every file in `assets/<slug>/SOURCES.md` with its author, licence and link, and say what you changed. Pictures you can't get permission for should be named there as not free.
- **Every button gives a light haptic.** Use `Pressable` from `@/components/pressable`, also for buttons that do nothing yet. It plays a tick on each tap unless the handler plays a haptic of its own. Pass `haptic={false}` to backdrops. Import haptics from `@/utils/haptics`, not from `expo-haptics`.
- **Motion runs on the UI thread.** Drive it from shared values and worklets, not from React state. Prefer one value that everything reads its place from, so that a move can be caught and turned round half-way.
- **No backend.** All data is local and made up. No loading, unless the loading is the animation.
- **Match the original.** Take sizes, colours and timing from the real app. Where you had to guess, say so.

## Before you open a pull request

In `apps/expo`:

```bash
npx tsc --noEmit
npx expo lint
```

Then try it on a phone, or in the simulator if you have no phone at hand. The simulator hides the software keyboard by default, so keyboard motion needs a real device.

Contributions to the code are under the [MIT licence](LICENSE).
