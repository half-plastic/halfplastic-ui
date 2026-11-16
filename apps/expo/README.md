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
    x-drawer/          one folder per animation, self-contained
  data/demos.ts        card metadata (app, title, icon, preview)
  theme/               gallery chrome tokens (aqua accent)
  utils/               display corner radius lookup
assets/previews/       still frames shown in the home cards
```

`gestureEnabled` is off on demo routes. A demo might own the left edge (the X drawer does), so the floating home button is the only way back.
