# halfplastic ui — app

The demo gallery. Expo SDK 58, and it runs in Expo Go, so you don't need a dev build.

```bash
npm install
npx expo start
```

## Layout

```
src/
  app/                 routes only
    _layout.tsx        fonts, gesture root, stack
    index.tsx          → screens/home
    demos/[slug].tsx   full-screen demo + floating home button
  screens/home/        gallery list, cards, phone mockup, bottom bar
  components/          shared chrome: glass surface, icon, pressable scale, home button
  demos/
    registry.ts        slug → screen
    <slug>/            one folder per demo, self-contained (theme.ts, data.ts, parts)
                       x-drawer, apple-wallet, chatgpt, blinkit, district, mrmr, tenten
  data/demos.ts        card metadata (app, title, icon, preview)
  theme/               gallery chrome tokens (aqua accent)
  utils/               display corner radius lookup
assets/previews/       still frames shown in the home cards
assets/icons/          real app logos for the gallery icons
assets/<slug>/         per-demo media (posters, trailers, photos)
```

The root README has the background (Make It Animated, rnmotion), the list of demos, and the gotchas we've run into.

`gestureEnabled` is off on demo routes. A demo might own the left edge (the X drawer does), so the floating home button is the only way back.
