import type { ImageSource } from 'expo-image';
import type { ComponentType } from 'react';
import type { ColorValue } from 'react-native';

import { AlyxLogo } from '@/demos/alyx/logo';
import { BindersLogo } from '@/demos/binders-decks/logo';
import { IvyLogo } from '@/demos/ivy/logo';
import { KaeruchiLogo } from '@/demos/kaeruchi/logo';
import { LckdnLogo } from '@/demos/lckdn/logo';
import { LumaLogo } from '@/demos/luma/logo';
import { OpenAILogo } from '@/demos/chatgpt/openai-logo';
import { EimiLogo } from '@/demos/eimi/logo';
import { EveryplaceLogo } from '@/demos/everyplace/logo';
import { FamilyLogo } from '@/demos/family-nfts/bits';
import { FamilyMark } from '@/demos/family-tray/logo';
import { PassLogo } from '@/demos/pass/logo';
import { PlacesLogo } from '@/demos/places/logo';
import { PsstLogo } from '@/demos/psst/wordmark';
import { SsenseLogo } from '@/demos/ssense/logo';
import { TenTenLogo } from '@/demos/tenten/logo';
import { TimepageLogo } from '@/demos/timepage/logo';
import { XLogo } from '@/demos/x-drawer/x-logo';

/** App-icon artwork: a logo centred on a solid tile, or a full-bleed image. */
export type DemoIcon =
  | {
      kind: 'logo';
      Logo: ComponentType<{ size: number; color?: ColorValue }>;
      /** Logo width as a fraction of the tile. */
      scale: number;
      background: string;
      color: string;
    }
  | { kind: 'image'; source: ImageSource; background: string };

/**
 * A short looping recording and its first frame, which stands in until the
 * video has loaded. `require()` of a missing file fails the bundle, so only
 * set these once the files are in `assets/previews/`.
 */
export interface DemoPreview {
  still: ImageSource;
  video?: number;
}

export interface Demo {
  slug: string;
  /** The app the interaction is studied from. */
  app: string;
  /** What the animation is. */
  title: string;
  description: string;
  tags: string[];
  icon: DemoIcon;
  /** Shown inside the phone mockup on the home list. */
  preview?: DemoPreview;
  /** Where the home button starts, as a fraction of the screen's height, if its usual place covers something you need. */
  homeAt?: number;
}

/**
 * Every demo in the gallery. Each slug maps to a self-contained screen in
 * `src/demos/registry.ts`; the website will read the same list later.
 */
export const demos: Demo[] = [
  {
    slug: 'corner-profile',
    app: 'Corner',
    title: 'A friend’s places',
    description:
      'Someone’s taste in places on one page. Scroll and their name fades into the top bar just as it leaves the page. Lists of places turn two columns at a time, and the row of dots slides along once the page has settled. Pick a city and everything narrows down to it. View all photos and the profile slides off for years of dinners and night walks: swipe to the next year with its name moving along above, or tap a year and it fades in on the spot.',
    tags: ['profile', 'pager', 'photos', 'scroll', 'spring'],
    icon: { kind: 'image', source: require('@/assets/icons/corner.webp'), background: '#4688DA' },
    preview: { still: require('@/assets/previews/corner-profile.webp'), video: require('@/assets/previews/corner-profile.mp4') },
  },
  {
    slug: 'airbnb',
    app: 'Airbnb',
    title: 'Where to?',
    description:
      'A page of homes with a search pill on top. Tap it and the pill grows into a card with maps to choose from, When and Who appear under it, and the page behind goes pale and out of focus. Tap the field and the card keeps growing until it fills the screen, just as the keyboard arrives. Pick a place, then your dates and who is coming, and the three cards trade heights as you go. Pull them down and it all folds back into the pill. You can turn it around at any point on the way.',
    tags: ['search', 'morph', 'blur', 'spring', 'keyboard', 'gestures'],
    icon: { kind: 'image', source: require('@/assets/icons/airbnb.webp'), background: '#FF385C' },
    preview: { still: require('@/assets/previews/airbnb.webp'), video: require('@/assets/previews/airbnb.mp4') },
    homeAt: 0.75,
  },
  {
    slug: 'corner-search',
    app: 'Corner',
    title: 'Vibe search',
    description:
      'Look for a place by its mood. Tap the search button and a piece of blue sky comes up over the map with a few ideas on it. Pick one and the sky sinks away, a little bubble says it is searching, and then every match pops up on the map at once. Pull the drawer up and the photos follow, one big card at a time, while the map slides along at half the speed so your pins stay in view. Tap a pin to go straight to its card.',
    tags: ['map', 'search', 'drawer', 'gestures', 'spring', 'blur'],
    icon: { kind: 'image', source: require('@/assets/icons/corner.webp'), background: '#4688DA' },
    preview: { still: require('@/assets/previews/corner-search.webp'), video: require('@/assets/previews/corner-search.mp4') },
    homeAt: 0.18,
  },
  {
    slug: 'structured',
    app: 'Structured',
    title: 'Day to week',
    description:
      'Pull the day down and it turns into the week: seven lines grow out of the dates, each day filled in as far as it has got, while the sheet shrinks to a card with the next task on it. Swipe for other weeks, tap a day, push the card back up. The + lets go of its corner and swells into a new task, whose header takes any colour you give it. What you add shows up on the day and on its line in the week.',
    tags: ['calendar', 'sheet', 'gestures', 'spring', 'liquid glass'],
    icon: { kind: 'image', source: require('@/assets/icons/structured.webp'), background: '#F2948E' },
    preview: { still: require('@/assets/previews/structured.webp'), video: require('@/assets/previews/structured.mp4') },
    homeAt: 0.57,
  },
  {
    slug: 'treeo',
    app: 'Treeo',
    title: 'App launch',
    description:
      'An emoji voting game wakes up. The page starts as empty panels with an emoji rocking in each, then they fill: the top players climb in row by row, votes land as tilted stickers, and the playlists spring up from below. The panels stay alive after that, with new names and new votes every few seconds. Tap a player and their profile builds itself, ring first, then the face, then a meter that says whether you two agree. The gear plays the launch again.',
    tags: ['launch', 'choreography', 'spring', 'emoji', 'profile', 'shader'],
    icon: { kind: 'image', source: require('@/assets/icons/treeo.webp'), background: '#0B0B12' },
    preview: { still: require('@/assets/previews/treeo.webp'), video: require('@/assets/previews/treeo.mp4') },
    homeAt: 0.69,
  },
  {
    slug: 'shop-surprise',
    app: 'Shop',
    title: 'Surprise me',
    description:
      'An endless board of gift ideas that you can push around in any direction. Tap Surprise me and it shrinks to a wall of hundreds of tiny pictures, curls up into a snow globe, hops, shakes and throws its snow in the air. Then it comes closer, unrolls, and stops at one collection with everything around it faded. Tap that and you fall into it, while its products pop up from the middle outwards. Grab the globe on the way and it turns in your hand; let go and it opens where you left it.',
    tags: ['skia', 'shader', 'zoom', 'gestures', 'shop', '3d'],
    icon: { kind: 'image', source: require('@/assets/icons/shop.webp'), background: '#5433EB' },
    preview: { still: require('@/assets/previews/shop-surprise.webp'), video: require('@/assets/previews/shop-surprise.mp4') },
  },
  {
    slug: 'shop',
    app: 'Shop',
    title: 'Product cards & Add to cart',
    description:
      'A little store of stationery on one card. Tap a product and its tile grows into the whole page, everything in it getting bigger together, while a round back button splits off the glass tab bar like a drop. Pull the page down and it shrinks in your hand and flies back into its tile. Add to cart lifts a white card out of the picture and throws it into a purple cart button, which comes off the bar just in time to catch it. Then a sheet shows how far you are from free shipping, and keeps up as you add to it.',
    tags: ['gestures', 'liquid glass', 'shared element', 'cart', 'sheet', 'spring', 'shop'],
    icon: { kind: 'image', source: require('@/assets/icons/shop.webp'), background: '#5433EB' },
    preview: { still: require('@/assets/previews/shop.webp'), video: require('@/assets/previews/shop.mp4') },
  },
  {
    slug: 'blinkit',
    app: 'Blinkit',
    title: 'Category browsing & product cards',
    description:
      'Blinkit’s category flow: a pinned search over the categories grid, a listing pushed like a native screen, and product cards that zoom out of the tapped tile, swipe side to side, and snap to fill the screen (corners landing under the display’s) once you scroll into them.',
    tags: ['shared element', 'pager', 'liquid glass', 'scroll'],
    icon: { kind: 'image', source: require('@/assets/icons/blinkit.png'), background: '#FFE141' },
    preview: { still: require('@/assets/previews/blinkit.webp'), video: require('@/assets/previews/blinkit.mp4') },
  },
  {
    slug: 'spotify',
    app: 'Spotify',
    title: 'Peeking modal',
    description:
      'A song is playing. Tap the green tick and a sheet peeks up with the playlists it is saved in, just far enough for a quick choice. Pull it further and it turns into the whole list on the way: Cancel and Done slide in on top, the search field opens in the middle and a green button fades up at the bottom, all tied to your finger. The same drag carries on into scrolling, and back at the top it takes the sheet down again. Tick a few, and the player tells you what changed.',
    tags: ['sheet', 'gestures', 'scroll', 'spring', 'search'],
    icon: { kind: 'image', source: require('@/assets/icons/spotify.webp'), background: '#000000' },
    preview: { still: require('@/assets/previews/spotify.webp'), video: require('@/assets/previews/spotify.mp4') },
    homeAt: 0.4,
  },
  {
    slug: 'granola-frosty',
    app: 'Granola',
    title: 'Ask anything under frost',
    description:
      'A list of meetings, and a pane of frosted glass that slides up over it with the keyboard. What it covers goes soft while the colours still glow through, and what it hasn’t reached stays sharp. Ask something, tap a suggestion, or open the chat history, a sheet that rests half way or fills the screen. Pull the pane down and it follows your finger. Let go early and it comes back up.',
    tags: ['blur', 'keyboard', 'sheet', 'liquid glass', 'gestures', 'spring'],
    icon: { kind: 'image', source: require('@/assets/icons/granola.webp'), background: '#B3C249' },
    preview: { still: require('@/assets/previews/granola-frosty.webp'), video: require('@/assets/previews/granola-frosty.mp4') },
  },
  {
    slug: 'polymarket',
    app: 'Polymarket',
    title: 'Watch and chat',
    description:
      'A tennis match with its prices on one page and its chat on the other. Swipe between them and the pages slide, buttons and all, but the two players stay: they move up and shrink into a small scoreboard while the title fades, and each ranking turns into a price half-way. Stop your finger anywhere and it all stops with you. The match plays on throughout, the lines creep along, people type, and you can answer or send up a heart.',
    tags: ['pager', 'gestures', 'video', 'chat', 'chart', 'numbers', 'keyboard'],
    icon: { kind: 'image', source: require('@/assets/icons/polymarket.webp'), background: '#1F6BFF' },
    preview: { still: require('@/assets/previews/polymarket.webp'), video: require('@/assets/previews/polymarket.mp4') },
  },
  {
    slug: 'district',
    app: 'District',
    title: 'Movie cards & seat map',
    description:
      'District’s movie booking (same team as Blinkit): movie cards that zoom out of the poster and play the trailer, snap to full screen as you scroll, then a language sheet, showtimes, and a pinch-to-zoom seat map with a mini-map.',
    tags: ['shared element', 'pager', 'video', 'pinch', 'liquid glass'],
    icon: { kind: 'image', source: require('@/assets/icons/district.png'), background: '#7A34D6' },
    preview: { still: require('@/assets/previews/district.webp'), video: require('@/assets/previews/district.mp4') },
  },
  {
    slug: 'kissaten',
    app: 'Kissaten',
    title: 'A letter, then a little tour',
    description:
      'A coffee app says hello. A letter comes up word by word over dim footage of somebody pouring, and Continue turns the night into squared paper. From there small speech bubbles show the way: a waving hand leads to your profile, the brewer you pick from the sheet is waiting in the first cell as it drops, and one more bubble sends you home. Tap the letter to have the rest of it at once. The + at the end starts it all over.',
    tags: ['onboarding', 'text', 'video', 'tooltips', 'sheet', 'liquid glass', 'blur'],
    icon: { kind: 'image', source: require('@/assets/icons/kissaten.webp'), background: '#FFFFFF' },
    preview: { still: require('@/assets/previews/kissaten.webp'), video: require('@/assets/previews/kissaten.mp4') },
  },
  {
    slug: 'granola-crunched',
    app: 'Granola',
    title: 'Crunched, a paper year in review',
    description:
      'A year of meetings told on sheets of paper. Each page tears off to show the next one: it curls over from the corner, its back catches the light and a shadow slides across what lies below. Use the buttons, or take a corner yourself and pull. Let go early and the page falls back, flick it and it flies off. Tape gets laid down, a torn slip brings the numbers, and a quote climbs up letter by letter.',
    tags: ['page curl', 'shader', 'gestures', 'spring', 'text'],
    icon: { kind: 'image', source: require('@/assets/icons/granola.webp'), background: '#B3C249' },
    preview: { still: require('@/assets/previews/granola-crunched.webp'), video: require('@/assets/previews/granola-crunched.mp4') },
  },
  {
    slug: 'goat',
    app: 'GOAT',
    title: 'Skate store & shoe wheel',
    description:
      'A wall of skate shoes under a blue sky. Tap one and a black page slides up with it, lit from two corners. Flick, and the next shoe comes up out of the dark while the last one dims. Or take hold of the little wheel at the edge: the shoes on it roll past your thumb and the big one swaps with every tick, its price catching up once you stop. Pull the first shoe down or tap the cross and the page drops away, with the wall turned to the shoe you ended on.',
    tags: ['pager', 'scrubber', 'haptics', 'gestures', 'spring', 'skia', 'shader'],
    icon: { kind: 'image', source: require('@/assets/icons/goat.webp'), background: '#000000' },
    preview: { still: require('@/assets/previews/goat.webp'), video: require('@/assets/previews/goat.mp4') },
  },
  {
    slug: 'cosmos',
    app: 'Cosmos',
    title: 'Inspired shopping',
    description:
      'A shop of brands and small collections. Tap something and its picture grows out of the row into a page of its own, while the tab bar melts into Share, Save and More. Scroll on and related pictures come up in two columns, the name at the top turns into a tiny picture of the thing, and the three buttons run together into one that takes you back up. Go back and the page slides away, or pull the picture down and it returns to its place in the row.',
    tags: ['shared element', 'scroll', 'masonry', 'liquid glass', 'gestures', 'carousel'],
    icon: { kind: 'image', source: require('@/assets/icons/cosmos.webp'), background: '#F9F9F7' },
    preview: { still: require('@/assets/previews/cosmos.webp'), video: require('@/assets/previews/cosmos.mp4') },
  },
  {
    slug: 'amie',
    app: 'Amie',
    title: 'Weightless to-dos',
    description:
      'A launch screen with your to-dos afloat behind it. They sail in from below, then drift and turn slowly over one another, and fade out behind the words. Pick one up and it swings from your finger. Throw it and it skids along the edge of the screen, picks up a spin and tumbles away. Tick a box and an emoji or two pops out, hangs there for a moment and falls upwards.',
    tags: ['physics', 'gestures', 'throw'],
    icon: { kind: 'image', source: require('@/assets/icons/amie.webp'), background: '#FFB3B3' },
    preview: { still: require('@/assets/previews/amie.webp'), video: require('@/assets/previews/amie.mp4') },
  },
  {
    slug: 'amy',
    app: 'Amy',
    title: 'Falling food & goals',
    description:
      'A food journal with a cat in the corner. Tap the cat and something to eat drops in: it turns as it falls, bounces, knocks into the others and piles up on the bar of totals. Tilt the phone and the lot rolls off the end. Tap the bar and your goals come into focus above it, and from then on the food lands on them instead. Type a meal and its emoji falls while the numbers go up. The flame opens the week’s charts, your streak and the cats it unlocks.',
    tags: ['physics', 'tilt', 'skia', 'sheet', 'liquid glass', 'blur'],
    icon: { kind: 'image', source: require('@/assets/icons/amy.webp'), background: '#FBFAF9' },
    preview: { still: require('@/assets/previews/amy.webp'), video: require('@/assets/previews/amy.mp4') },
  },
  {
    slug: 'yapa',
    app: 'Yapa',
    title: 'Card pager & prices',
    description:
      'A wall of trading cards with a price on each. Tap one and it flies out of the grid while its page fades up around it. Swipe to the next card and the whole page follows: the background takes on that card’s colours, the digits of the price roll over, and the chart bends into its new shape, green for up and red for down. Run a finger along the chart to read any day, scroll down for sales and grades, and close to send the card back to its place.',
    tags: ['pager', 'shared element', 'chart', 'skia', 'color', 'numbers', '3d', 'liquid glass'],
    icon: { kind: 'image', source: require('@/assets/icons/yapa.webp'), background: '#FFFFFF' },
    preview: { still: require('@/assets/previews/yapa.webp'), video: require('@/assets/previews/yapa.mp4') },
  },
  {
    slug: 'archiv',
    app: 'ARCHIV',
    title: 'Objects',
    description:
      'A feed of everyday objects, one to a card, that never runs out. The header is a card too: the feed joins it as it slides behind, the hairline between them shrinks along the round corners, and a thin black gap opens again as the card leaves. Tap an object and it stays where it is while its card grows to fill the screen and pushes the others aside. Pull down and the object goes back to its place as the words fall away.',
    tags: ['shared element', 'scroll', 'gestures', 'spring', 'liquid glass'],
    icon: { kind: 'image', source: require('@/assets/icons/archiv.webp'), background: '#FFFFFF' },
    preview: { still: require('@/assets/previews/archiv.webp'), video: require('@/assets/previews/archiv.mp4') },
  },
  {
    slug: 'rex',
    app: 'Rex',
    title: 'Terminal panes & overview',
    description:
      'Terminals on your other machines, a swipe apart. Pull sideways to go from pane to pane while a small map in the corner follows your finger. Pinch, and the whole terminal shrinks into its place among the session’s other tabs; swipe on to the next session, then tap one and it grows back to fill the screen. Any of it can be caught half-way. The shell is a pretend one that knows a few commands, and the gear switches between dark and light.',
    tags: ['gestures', 'pinch', 'zoom', 'pager', 'keyboard', 'liquid glass'],
    icon: { kind: 'image', source: require('@/assets/icons/rex.webp'), background: '#FFFFFF' },
    preview: { still: require('@/assets/previews/rex.webp'), video: require('@/assets/previews/rex.mp4') },
  },
  {
    slug: 'lckdn-wire',
    app: 'LCKDN',
    title: 'Barbed wire',
    description:
      'A strand of barbed wire hangs across LCKDN’s auto-invest page, and it is real enough to grab. Take hold of it anywhere and pull: the bend runs along the wire, the barbs turn with it, and the whole length slides after your finger. Let go and it whips back, wobbles and settles. Fling the page and that shakes it too.',
    tags: ['physics', 'gestures', 'skia', 'haptics', 'scroll'],
    icon: { kind: 'image', source: require('@/assets/icons/lckdn.webp'), background: '#1A00FF' },
    preview: { still: require('@/assets/previews/lckdn-wire.webp'), video: require('@/assets/previews/lckdn-wire.mp4') },
  },
  {
    slug: 'pinterest',
    app: 'Pinterest',
    title: 'Pins & board tabs',
    description:
      'Tap a pin and it grows out of the grid into its own page, taking the feed with it. Swipe to the next pin, or drag it down and it shrinks in your hand and flies back to its place, wherever that is by now; catch it on the way if you change your mind. Behind it, boards sit side by side under one strip of tabs that keeps up with your finger, each with its own cover and its own scroll position.',
    tags: ['shared element', 'gestures', 'masonry', 'pager', 'spring', 'video'],
    icon: { kind: 'image', source: require('@/assets/icons/pinterest.webp'), background: '#FFFFFF' },
    preview: { still: require('@/assets/previews/pinterest.webp'), video: require('@/assets/previews/pinterest.mp4') },
  },
  {
    slug: 'crouton-scaling',
    app: 'Crouton',
    title: 'Recipe scaling',
    description:
      'Crouton’s recipe page, where every quantity is live. Tap Scale and a panel slides open: say how many times over, how many it should feed, or tap an ingredient and say how much of it you have. The slider’s thumb turns to glass under your finger while the whole list keeps up in proper fractions, 1 ½ cups here and ¾ tsp there. The button beside it switches units and moves the quantities to the start or end of the line.',
    tags: ['slider', 'liquid glass', 'fractions', 'menu', 'numbers'],
    icon: { kind: 'image', source: require('@/assets/icons/crouton.webp'), background: '#D9CBB8' },
    preview: { still: require('@/assets/previews/crouton-scaling.webp'), video: require('@/assets/previews/crouton-scaling.mp4') },
  },
  {
    slug: 'crouton-steps',
    app: 'Crouton',
    title: 'Step by step',
    description:
      'The recipe, one instruction at a time, readable from across the kitchen. Swipe or tap through the steps, touch an ingredient and a glass bubble rises off the word with how much of it you need, touch a time and the timer comes up already set. The ingredients wait in a glass sheet you can tick off, pull up to full height or leave low while you turn the page.',
    tags: ['pager', 'sheet', 'liquid glass', 'timer', 'text'],
    icon: { kind: 'image', source: require('@/assets/icons/crouton.webp'), background: '#D9CBB8' },
    preview: { still: require('@/assets/previews/crouton-steps.webp'), video: require('@/assets/previews/crouton-steps.mp4') },
  },
  {
    slug: 'kaeruchi',
    app: 'Kaeruchi',
    title: 'Pixel pet handheld',
    description:
      'A habit tracker dressed as a nineties toy. Three pearly buttons drive a green LCD whose pixels are as slow as the real thing: tick a task and Pip hops for joy, leaving ghosts behind and throwing hearts; travel and the kitchen is wiped away a column at a time. The pink case catches a light that never sits still, so tilt the phone and watch it slide. Finish all five and Pip grows up.',
    tags: ['pixel art', 'skia', 'shader', 'haptics', 'retro'],
    icon: { kind: 'logo', Logo: KaeruchiLogo, scale: 0.7, background: '#B3BF97', color: '#262F21' },
    preview: { still: require('@/assets/previews/kaeruchi.webp'), video: require('@/assets/previews/kaeruchi.mp4') },
  },
  {
    slug: 'places',
    app: 'Places',
    title: 'Map pins & flip card',
    description:
      'A dark map of Manhattan with places pinned to it: round photos under crooked sticker labels. Pan and whatever leaves the screen shrinks and clings to the edge, then swells back into a pin as you return. Tap one and the pin itself grows into a card with its point still on the street; tap again (or drag it round) and it flips over in 3D to the story behind the place, “Show more” stretches it tall, and closing folds it back into its pin.',
    tags: ['map', 'shared element', '3d', 'gestures', 'spring', 'pinch'],
    icon: { kind: 'logo', Logo: PlacesLogo, scale: 0.66, background: '#2B2B2D', color: '#FFFFFF' },
    preview: { still: require('@/assets/previews/places.webp'), video: require('@/assets/previews/places.mp4') },
  },
  {
    slug: 'alyx',
    app: 'Alyx',
    title: 'Log a drink',
    description:
      'A caffeine tracker whose + is also its sheet: tap it and the button swells into a keypad, its orange draining out as the keys come into focus. Switch to drinks and the keys melt into a shelf of small, cheerful characters while the sheet grows to fit. Pick a cold brew and the figures roll over, then Log drops the whole thing back into the button and the week’s chart finds its scale.',
    tags: ['fab', 'morph', 'sheet', 'chart', 'blur', 'numbers', 'skia', 'shader'],
    icon: { kind: 'logo', Logo: AlyxLogo, scale: 0.68, background: '#6562F3', color: '#FFFFFF' },
    preview: { still: require('@/assets/previews/alyx.webp'), video: require('@/assets/previews/alyx.mp4') },
  },
  {
    slug: 'alyx-onboarding',
    app: 'Alyx',
    title: 'Onboarding',
    description:
      'Six steps and not one page push. The pill at the top takes in the next icon and ticks off the last, the bottom button changes width as its letters roll over, the lights behind drift to new places, and the step in between goes out of focus and comes back as the next. Spin a ruler to your bedtime, pick a theme that recolours everything already on screen, and let a cup of coffee talk you into it. Your choices carry on into the app.',
    tags: ['onboarding', 'blur', 'morph', 'skia', 'theme', 'text', 'mascot', 'shader'],
    icon: { kind: 'logo', Logo: AlyxLogo, scale: 0.68, background: '#6562F3', color: '#FFFFFF' },
    preview: { still: require('@/assets/previews/alyx-onboarding.webp'), video: require('@/assets/previews/alyx-onboarding.mp4') },
  },
  {
    slug: 'everyplace',
    app: 'Everyplace',
    title: 'Onboarding',
    description:
      'Five pages that explain a place-saving app without a screenshot in sight. Tiles burst out from the middle; category pills fly in out of focus and take turns in the spotlight while the rest go grey; notes and photos pile up; sixteen tiles rush together and fly apart as four lists; and a ring of apps circles a card in a rainbow halo, dropping in one at a time. Turning the page slides and blurs the old copy past the new, and you can tap through as fast as you like.',
    tags: ['onboarding', 'skia', 'blur', 'shader', 'stagger', 'loop'],
    icon: { kind: 'logo', Logo: EveryplaceLogo, scale: 0.8, background: '#F1F1F4', color: '#EF2369' },
    preview: { still: require('@/assets/previews/everyplace.webp'), video: require('@/assets/previews/everyplace.mp4') },
  },
  {
    slug: 'ssense',
    app: 'SSENSE',
    title: 'Filters',
    description:
      'SSENSE’s shop, black on white and nothing else. The bar over the grid opens a sheet of options set at headline size, with a dash against the one you are on; pick another and the products are gone at once, “LOADING ITEMS” draws its thin line, and the new order fades up. Scroll and the header holds still for a while before it rides away with the products. Sorting, sale only, designer and category all work.',
    tags: ['filters', 'sheet', 'scroll', 'grid', 'loading'],
    icon: { kind: 'logo', Logo: SsenseLogo, scale: 0.92, background: '#FFFFFF', color: '#000000' },
    preview: { still: require('@/assets/previews/ssense.webp'), video: require('@/assets/previews/ssense.mp4') },
  },
  {
    slug: 'chatgpt-voice',
    app: 'ChatGPT',
    title: 'Tactile blob',
    description:
      'ChatGPT’s voice orb: a little sky with clouds drifting through it. Tap it and it drops from the middle of the screen to a perch on the composer, landing a size too small and swelling back, while the transcript comes up behind it. Take hold and it stretches like rubber: the far side stays put, the near side comes with your finger, and it rings like jelly when you let go. Throw it and it goes where it was thrown. One circle, one Skia shader.',
    tags: ['skia', 'shader', 'gestures', 'spring', 'keyboard', 'haptics'],
    icon: { kind: 'logo', Logo: OpenAILogo, scale: 0.68, background: '#FFFFFF', color: '#000000' },
    preview: { still: require('@/assets/previews/chatgpt-voice.webp'), video: require('@/assets/previews/chatgpt-voice.mp4') },
  },
  {
    slug: 'timepage',
    app: 'Timepage',
    title: 'Fluid navigation',
    description:
      'Timepage’s calendar has no screens, only a zoom. Touch a day and its band grows until it is the page: the black rail of dates slides off one edge, the handle and the + off the others, and the day’s schedule comes up from half size out of the same row. Swipe right, pull down or pinch to send it back, held under your finger the whole way. Scroll away from today and a round chevron pops up to carry you home.',
    tags: ['zoom', 'shared element', 'calendar', 'gestures', 'scroll', 'pinch'],
    icon: { kind: 'logo', Logo: TimepageLogo, scale: 1, background: '#1F1F1F', color: '#FFFFFF' },
    preview: { still: require('@/assets/previews/timepage.webp'), video: require('@/assets/previews/timepage.mp4') },
  },
  {
    slug: 'family-tray',
    app: 'Family',
    title: 'Morphing tray',
    description:
      'Family’s action button. The round “+” swells into a dark tray of Send, Swap and Receive; pick one and the same tray grows on into the whole screen, its old contents fading over the new ones while the wallet steps back behind it. Closing walks it all back: screen, tray, button. It is one black shape throughout, so you can catch it half-way or pull it down a stage at a time.',
    tags: ['fab', 'morph', 'menu', 'spring', 'gestures'],
    icon: { kind: 'logo', Logo: FamilyMark, scale: 0.62, background: '#35B7A7', color: '#FFFFFF' },
    preview: { still: require('@/assets/previews/family-tray.webp'), video: require('@/assets/previews/family-tray.mp4') },
  },
  {
    slug: 'luma',
    app: 'Luma',
    title: 'Events list & zoom into an event',
    description:
      'Luma’s events tab. The bar has no title: as you scroll, the day you have reached takes the line under the wordmark, each one handing over to the next. Tap an event and its page grows out of the thumbnail; swipe right or pull down and it shrinks back into it. On the page the glass Share button stretches into a capsule to make room for the pass once Register has scrolled away, and registering turns the sheet into a ticket.',
    tags: ['shared element', 'scroll', 'liquid glass', 'sheet', 'gestures'],
    icon: { kind: 'logo', Logo: LumaLogo, scale: 0.5, background: '#0C0C0E', color: '#FFFFFF' },
    preview: { still: require('@/assets/previews/luma.webp'), video: require('@/assets/previews/luma.mp4') },
  },
  {
    slug: 'lckdn',
    app: 'LCKDN',
    title: 'Stat calendar',
    description:
      'LCKDN charges you for time wasted on social media and invests the money. Its stat screen is a calendar of dots: sized by the minutes lost, with a red slice for whatever went over the limit. Flip to “invested” and every dot resizes to the money put in that day. Rest a finger on the dots to scrub through days, swipe to change month, and tap one for its receipt in a frosted sheet that swipes from day to day.',
    tags: ['chart', 'calendar', 'sheet', 'pager', 'scrubber'],
    icon: { kind: 'logo', Logo: LckdnLogo, scale: 0.6, background: '#DDDFDC', color: '#1E30E6' },
    preview: { still: require('@/assets/previews/lckdn.webp'), video: require('@/assets/previews/lckdn.mp4') },
  },
  {
    slug: 'alma',
    app: 'Alma',
    title: 'Action button',
    description:
      'Alma’s “+”. Tap it and the day view washes out into a soft glow while the button splits into three (type, speak, snap), a fan of tilted cards rises out of it, and the plus turns into the × that puts it all back. A card grows into an explainer with its key words in little pills, the buttons falling out of focus behind it. The mic takes the whole screen over: the glow warms, four dots jostle, and suggestions slide past in three rows.',
    tags: ['fab', 'menu', 'spring', 'skia', 'marquee', 'stagger', 'blur'],
    icon: { kind: 'image', source: require('@/assets/icons/alma.webp'), background: '#AEEF4B' },
    preview: { still: require('@/assets/previews/alma.webp'), video: require('@/assets/previews/alma.mp4') },
  },
  {
    slug: 'eimi',
    app: 'Eimi',
    title: 'Welcome loop',
    description:
      'Eimi’s welcome screen is one animation on a loop. Words rattle through like a slot machine, every letter landing askew and springing upright: “I want to… learn… computer key points”. The answer shrinks into an empty card among other empty cards, the card is picked with a shiver, bursts into colour a size too big, and the whole wall of flashcards follows it and starts to drift. The logo is a pair of eyes that blink.',
    tags: ['loop', 'text', 'stagger', 'spring', 'onboarding'],
    icon: { kind: 'logo', Logo: EimiLogo, scale: 0.72, background: '#E5E5E5', color: '#48A9DE' },
    preview: { still: require('@/assets/previews/eimi.webp'), video: require('@/assets/previews/eimi.mp4') },
  },
  {
    slug: 'ivy',
    app: 'Ivy',
    title: 'Yesterday',
    description:
      'Ivy’s recap of a finished day. Land on a past day and it builds itself: rings of light swell out, three puffy stars spin up edge-on out of the middle and hang there bobbing, then the count, its laurels and the timeline arrive one after another. The day names re-space themselves as you swipe from a recap to a list, and pulling a day down docks it under Review.',
    tags: ['reveal', 'stagger', 'pager', 'sheet', '3d'],
    icon: { kind: 'logo', Logo: IvyLogo, scale: 0.7, background: '#E5531A', color: '#FFFFFF' },
    preview: { still: require('@/assets/previews/ivy.webp'), video: require('@/assets/previews/ivy.mp4') },
  },
  {
    slug: 'family-nfts',
    app: 'Family',
    title: 'Browse NFTs',
    description:
      'Family’s NFT sheet. One piece of art is the same view in three places: big above its details, a tile in a carousel of everything you hold, and edge to edge on its own. Pull the details down and they fall away as the art steps back and its neighbours slide in; the sheet takes each piece’s colour as you swipe; tap the art and it fills the width. The art itself is a looping video that never restarts.',
    tags: ['shared element', 'carousel', 'gestures', 'video', 'scroll'],
    icon: { kind: 'logo', Logo: FamilyLogo, scale: 0.62, background: '#35B7A7', color: '#FFFFFF' },
    preview: { still: require('@/assets/previews/family-nfts.webp'), video: require('@/assets/previews/family-nfts.mp4') },
  },
  {
    slug: 'psst',
    app: 'Psst',
    title: 'Cue card deck',
    description:
      'Psst’s sign-in screen. A deck of cue cards you thumb through: the top card tilts and lifts as you drag it, the stack behind moves up a place, and the whole screen crossfades to the next card’s colour. The cards are live: a countdown, pulsing rings, a habit heatmap. Flick one up to hold it at the top of the screen like a notification.',
    tags: ['cards', 'gestures', 'spring', 'color', 'onboarding'],
    icon: { kind: 'logo', Logo: PsstLogo, scale: 0.86, background: '#8E6FE5', color: '#000000' },
    preview: { still: require('@/assets/previews/psst.webp'), video: require('@/assets/previews/psst.mp4') },
  },
  {
    slug: 'pass',
    app: 'Pass',
    title: 'Password lock',
    description:
      'A “Set your password” card with a combination lock on top. Every rule you meet ticks itself off (a dot grows into the circle, the label wipes green) and solves one reel of the lock, which spins past its digits with motion blur and lands on a tick. Meet all four and the list folds into “Strong password”, the padlock shuts, and the button wakes up.',
    tags: ['form', 'skia', 'spring', 'keyboard', 'haptics', 'blur'],
    icon: { kind: 'logo', Logo: PassLogo, scale: 0.78, background: '#1D1D1F', color: '#58D86C' },
    preview: { still: require('@/assets/previews/pass.webp'), video: require('@/assets/previews/pass.mp4') },
  },
  {
    slug: 'binders-decks-gallery',
    app: 'Mooligan',
    title: '3D card box & binders',
    description:
      'The collection side of a trading card app. A cardboard box of cards, built from plain views in real 3D, turns to face you and opens its rarity breakdown under liquid glass. A binder’s four pocketed cards fly out to become the first tiles of its grid; a tile grows into the card screen with nothing fading; and “+” shrinks that screen into a strip above a sheet for adding the card to binders and decks.',
    tags: ['shared element', '3d', 'liquid glass', 'sheet', 'grid'],
    icon: { kind: 'logo', Logo: BindersLogo, scale: 0.62, background: '#3B1D6E', color: '#F3D58A' },
    preview: { still: require('@/assets/previews/binders-decks-gallery.webp'), video: require('@/assets/previews/binders-decks-gallery.mp4') },
  },
  {
    slug: 'binders-decks',
    app: 'Mooligan',
    title: 'Foil card & thumbnail scrubber',
    description:
      'A binder of trading cards. The card floats in 3D over a smoked tray, its foil glittering as it tilts (drag it sideways to turn it yourself). Along the bottom, a liquid-glass pill of thumbnails slides under a magnifying lens: hold it and a preview card pops out, swinging with your thumb, then flies up to take the main card’s place when you let go.',
    tags: ['scrubber', 'liquid glass', '3d', 'shader', 'skia', 'shared element', 'pinch'],
    icon: { kind: 'logo', Logo: BindersLogo, scale: 0.62, background: '#3B1D6E', color: '#F3D58A' },
    preview: { still: require('@/assets/previews/binders-decks.webp'), video: require('@/assets/previews/binders-decks.mp4') },
  },
  {
    slug: 'tenten',
    app: 'ten ten',
    title: 'Onboarding & profile',
    description:
      'ten ten’s sign-up: whole screens push in on a quick ease-out while the keyboard rises with them, every button riding on top of it. Dialogs pop out of the field you just filled, “an email has been sent” shrinks into the code prompt as you type, and “can’t find the mail?” counts down its resend. Then the walkie-talkie home (hold to talk) with your profile in a sheet: pin, silent mode, add by #pin and the danger zone.',
    tags: ['onboarding', 'keyboard', 'dialog', 'otp', 'sheet'],
    icon: { kind: 'logo', Logo: TenTenLogo, scale: 0.46, background: '#FF0000', color: '#FFFFFF' },
    preview: { still: require('@/assets/previews/tenten.webp'), video: require('@/assets/previews/tenten.mp4') },
  },
  {
    slug: 'mrmr',
    app: 'mrmr: local communities',
    title: 'Swipeable group rooms',
    description:
      'mrmr’s chats: communities fold open to their rooms, and inside one you swipe between rooms Pinterest style, the tab underline stretching and the strip gliding along on the UI thread. Tap the header for the group’s details; DMs tuck consecutive bubbles together.',
    tags: ['pager', 'tabs', 'chat', 'keyboard'],
    icon: { kind: 'image', source: require('@/assets/icons/mrmr.png'), background: '#DC939F' },
    preview: { still: require('@/assets/previews/mrmr.webp'), video: require('@/assets/previews/mrmr.mp4') },
  },
  {
    slug: 'x-drawer',
    app: 'X',
    title: 'Drawer animation',
    description:
      'The X side drawer: the feed slides aside as one rounded card whose corners sit exactly under the screen’s own, so the seam is invisible at rest. The menu fades up underneath it. Drag it, flick it, or tap the avatar.',
    tags: ['drawer', 'gestures', 'spring'],
    icon: { kind: 'logo', Logo: XLogo, scale: 0.52, background: '#000000', color: '#FFFFFF' },
    preview: { still: require('@/assets/previews/x-drawer.webp'), video: require('@/assets/previews/x-drawer.mp4') },
  },
  {
    slug: 'chatgpt',
    app: 'ChatGPT',
    title: 'Composer & thinking slider',
    description:
      'ChatGPT’s composer: it grows with the keyboard, hides a thinking-effort gauge that opens a liquid-glass slider with snapping haptics, and flies each sent message up into its bubble while the header morphs. Replies are streamed hipster ipsum.',
    tags: ['keyboard', 'liquid glass', 'slider', 'haptics', 'streaming'],
    icon: { kind: 'logo', Logo: OpenAILogo, scale: 0.6, background: '#000000', color: '#FFFFFF' },
    preview: { still: require('@/assets/previews/chatgpt.webp'), video: require('@/assets/previews/chatgpt.mp4') },
  },
];
