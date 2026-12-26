# halfplastic ui: website

The web twin of the app: every animation as a looping recording, with a page for each one that has its source code and who made the original. Built with [Astro](https://astro.build) as plain static files.

## Run it

Needs Node 22.23 or newer. Nothing has to be installed in `apps/expo`.

```bash
cd apps/website
npm install
npm run dev       # http://localhost:4321
```

| Command | What it does |
| --- | --- |
| `npm run dev` | The site with live reload |
| `npm run build` | The finished site, in `dist/` |
| `npm run preview` | Serves `dist/` to look at it |
| `npm run check` | Type check |

The site is at https://halfplastic.vercel.app. `npm run deploy` builds it and puts it there; it needs the Vercel CLI and access to the project. Pushing to GitHub doesn't deploy it.

`dist/` can go on any static host. Set the address of the site in `site.config.mjs`, or in the environment variable `SITE_URL` when building. An address with a path (`https://name.github.io/halfplastic-ui`) works too. Files in `_astro/` have a hash in their name and can be cached for good.

## Where things come from

Nothing about the animations is written down here. `scripts/prepare.mjs` runs before `dev`, `build` and `check`, and reads:

| From | For |
| --- | --- |
| `apps/expo/src/data/demos.ts` | The list: titles, descriptions, tags, icons, previews |
| `apps/expo/src/data/filters.ts` | The Design, App and Effect groups |
| `apps/expo/src/data/credits.ts` | Makers and links |
| `apps/expo/src/data/project.ts` | The address on GitHub, the folder of each animation |
| `apps/expo/src/data/search.ts` | The search itself, the same code as in the app |
| `apps/expo/src/demos/registry.ts` | The file each animation starts in |
| `apps/expo/assets/previews/`, `assets/icons/` | Recordings, first frames, icons |
| `docs/brand/` | The favicon |

It writes to `src/generated/`, which git ignores. The files listed on an animation's page are its folder and everything those files import. The code is coloured while building; the first file is in the page, the others load when they are opened.

While `npm run dev` is running, `npm run prepare-data` in another terminal picks up changes in the app.

## A new animation

Add it to the app as the main README describes and build again. Two things to know:

- An icon that is a component in the app, rather than a picture, needs a PNG of the whole tile (256 px, background included, square corners) at `src/assets/icons/<slug>.png`. The build stops and says so if it is missing.
- `src/assets/og.png` (1200 x 630), the picture shown with shared links, is a fixed file.

## Try the app

`/try/` is the one place that says how to get the app onto a phone. The app needs Expo Go 59, and until early January 2027 the App Store and Google Play have 58. When both have 59, set `expoGoInStores` to `true` in `site.config.mjs`: the page then links to the stores and leaves the detours out. The picture of the app is `src/assets/app-home.webp`.

## In the browser

There are three small scripts and no framework. `gallery.ts` does the filters and the search and keeps them in the address (`?design=sheets`, `?app=corner`, `?effect=blur`, `?q=drawer`). `previews.ts` loads and plays the videos that are on screen, and leaves the first frame with a play button for people who ask for less motion or less data. `code.ts` switches files. Fonts are served by the site; nothing comes from anywhere else.
