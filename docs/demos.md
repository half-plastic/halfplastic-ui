# The animations

What each animation does, how it is built and where to start reading. Values described as measured or fitted come from going through a recording of the original frame by frame.

The people behind the originals are in [credits.md](credits.md). Problems that came up along the way are in [gotchas.md](gotchas.md).

<details>
<summary>All 48 animations</summary>

- [Airbnb: Where to?](#airbnb-where-to)
- [Alma: Action button](#alma-action-button)
- [Alyx: Log a drink](#alyx-log-a-drink)
- [Alyx: Onboarding](#alyx-onboarding)
- [Amie: Weightless to-dos](#amie-weightless-to-dos)
- [Amy: Falling food & goals](#amy-falling-food--goals)
- [ARCHIV: Objects](#archiv-objects)
- [Blinkit: Category browsing & product cards](#blinkit-category-browsing--product-cards)
- [ChatGPT: Composer & thinking slider](#chatgpt-composer--thinking-slider)
- [ChatGPT: Tactile blob](#chatgpt-tactile-blob)
- [Corner: A friend’s places](#corner-a-friends-places)
- [Corner: Vibe search](#corner-vibe-search)
- [Cosmos: Inspired shopping](#cosmos-inspired-shopping)
- [Crouton: Recipe scaling](#crouton-recipe-scaling)
- [Crouton: Step by step](#crouton-step-by-step)
- [District: Movie cards & seat map](#district-movie-cards--seat-map)
- [Eimi: Welcome loop](#eimi-welcome-loop)
- [Everyplace: Onboarding](#everyplace-onboarding)
- [Family: Browse NFTs](#family-browse-nfts)
- [Family: Morphing tray](#family-morphing-tray)
- [GOAT: Skate store & shoe wheel](#goat-skate-store--shoe-wheel)
- [Granola: Ask anything under frost](#granola-ask-anything-under-frost)
- [Granola: Crunched, a paper year in review](#granola-crunched-a-paper-year-in-review)
- [Ivy: Yesterday](#ivy-yesterday)
- [Kaeruchi: Pixel pet handheld](#kaeruchi-pixel-pet-handheld)
- [Kissaten: A letter, then a little tour](#kissaten-a-letter-then-a-little-tour)
- [LCKDN: Barbed wire](#lckdn-barbed-wire)
- [LCKDN: Stat calendar](#lckdn-stat-calendar)
- [Luma: Events list & zoom into an event](#luma-events-list--zoom-into-an-event)
- [Mooligan: 3D card box & binders](#mooligan-3d-card-box--binders)
- [Mooligan: Foil card & thumbnail scrubber](#mooligan-foil-card--thumbnail-scrubber)
- [mrmr: Swipeable group rooms](#mrmr-swipeable-group-rooms)
- [Pass: Password lock](#pass-password-lock)
- [Pinterest: Pins & board tabs](#pinterest-pins--board-tabs)
- [Places: Map pins & flip card](#places-map-pins--flip-card)
- [Polymarket: Watch and chat](#polymarket-watch-and-chat)
- [Psst: Cue card deck](#psst-cue-card-deck)
- [Rex: Terminal panes & overview](#rex-terminal-panes--overview)
- [Shop: Product cards & Add to cart](#shop-product-cards--add-to-cart)
- [Shop: Surprise me](#shop-surprise-me)
- [Spotify: Peeking modal](#spotify-peeking-modal)
- [SSENSE: Filters](#ssense-filters)
- [Structured: Day to week](#structured-day-to-week)
- [ten ten: Onboarding & profile](#ten-ten-onboarding--profile)
- [Timepage: Fluid navigation](#timepage-fluid-navigation)
- [Treeo: App launch](#treeo-app-launch)
- [X: Drawer animation](#x-drawer-animation)
- [Yapa: Card pager & prices](#yapa-card-pager--prices)

</details>

## Airbnb: Where to?

A search pill grows into a "Where to?" card with When and Who under it, then into a full-screen field as the keyboard arrives. Modelled on an earlier version of the app's search.

- The pill, the card and the full-screen field are one white box. Three springs place everything: `open` (pill to card), `full` (card to screen) and one share per card for the accordion. `use-search.ts` turns them into the three cards' frames in one worklet, so any step can be turned round on the way.
- Fades run on their own clocks, as they do in the app: the pill's words are gone in 80 ms, the card's take 450.
- The page behind is blurred by an animated `BlurView` and a pale veil, both tied to `open`.
- Pulling the calendar down past its top pulls the cards.
- The homes are real houses in Creative Commons photographs, the maps are raster maps from Wikimedia Commons turned grey, and Albert Sans stands in for Airbnb Cereal. Places and prices are made up.

Key files: `use-search.ts` (the frames), `search.tsx`, `where.tsx`, `when.tsx`, `who.tsx`, `home.tsx`.

[Code](../apps/expo/src/demos/airbnb) · [Picture sources](../apps/expo/assets/airbnb/SOURCES.md)

## Alma: Action button

The nutrition app's action button. The "+" splits into three round buttons under a fan of tilted cards while the day view washes out into a glow. A card grows into an explainer, and the mic switches to a voice screen.

- Three shared values, `menu`, `info` and `voice`, drive everything.
- The glow is a few big blurred circles in Skia (`backdrop.tsx`).
- The explainer sets its key words in small pills inside the running text. The voice screen has jostling dots and three marquee rows.

Key files: `index.tsx` (the button and the three values), `backdrop.tsx`, `cards.tsx`, `voice.tsx`.

[Code](../apps/expo/src/demos/alma) · [Picture sources](../apps/expo/assets/alma/SOURCES.md)

## Alyx: Log a drink

The caffeine tracker's home and log sheet. The + swells into a keypad, switches to a shelf of drinks, and drops back into the button.

- The + and the sheet are one view. A single `open` value carries it from button to sheet, with its contents laid out once at full size and scaled to its width (`log-sheet.tsx`).
- Keypad and drinks share the body and blur into each other as the height springs.
- Rolling figures and button labels are SwiftUI's `numericText` transition through `@expo/ui` (`roll-text.ios.tsx`).
- The pastel lights are one Skia shader with six blobs that glide between named scenes (`blobs.tsx`).
- The drink characters are vector drawings in `characters.tsx`, from before the project's no-SVG rule.

Key files: `log-sheet.tsx`, `home.tsx`, `chart.tsx`, `blobs.tsx`, `roll-text.ios.tsx`.

[Code](../apps/expo/src/demos/alyx)

## Alyx: Onboarding

Six steps that swap in place. It ends in the home of the `alyx` demo with the limit, bedtime and theme you picked.

- Steps go out of focus and come back as the next one, while the step pill, the buttons and the lights stay and change shape (`onboarding.tsx`).
- Shares its folder, theme and lights with `alyx`.
- The Health sheet is a drawing, so no permission is asked for. The paywall can't charge anyone.

Key files: `onboarding.tsx`, `step-pill.tsx`, the six `step-*.tsx` pages, `health-sheet.tsx`.

[Code](../apps/expo/src/demos/alyx)

## Amie: Weightless to-dos

A launch screen with to-dos afloat behind it. Pick one up, throw it, tick it off.

- It looks like a pile, but there is no gravity and the cards never touch. Tracked frame by frame, each one drifts in a straight line, turns, and loses about a tenth of its speed a second.
- Only the walls push back, with the button's top edge as the floor. They act on round-cornered boxes with friction and very little bounce, 120 ticks a second on the UI thread (`physics.ts`), so a thrown card skids and starts to tumble.
- A held card hangs from the spot that was grabbed. The clock stops once everything is still (`room.ts`).
- Each card is an ordinary view with its own animated style. What lies on top is a second style, because `zIndex` costs a layout pass and the moves don't.
- The emoji from a ticked box pop, hang for 0.29 s and rise at 1040 pt/s² (`treat.tsx`).
- The cards sailing in at the start is an addition. Names on the cards are made up.

Key files: `physics.ts`, `room.ts`, `card.tsx`, `treat.tsx`.

[Code](../apps/expo/src/demos/amie) · [Picture sources](../apps/expo/assets/amie/SOURCES.md)

## Amy: Falling food & goals

A food journal where every tap on the cat drops an emoji. They land, pile up and roll off the bar of totals.

- The emoji are equal discs with spin, friction and bounce, stepped 120 times a second on the UI thread (`physics.ts`, fitted to a recording frame by frame) and drawn as one Skia `Atlas`.
- The clock stops when nothing moves. Tilting the phone, a finger or the bar moving starts it again (`pile.tsx`). Tilt uses the sideways part of gravity, so it doesn't matter how far back you hold the phone.
- The goals card is not the bar grown taller but a card that comes into focus above it. A second and a half later its top becomes the floor, and whatever lay on the bar drops out of the screen, as in the app.
- Meals are looked up in a small made-up table (`foods.ts`) and fill the rings, the week's charts, the streak and the first badge.
- The sheet is the system's page sheet through React Native's `Modal`.

Key files: `physics.ts`, `pile.tsx`, `goals.tsx`, `foods.ts`, `stats-sheet.tsx`.

[Code](../apps/expo/src/demos/amy) · [Picture sources](../apps/expo/assets/amy/SOURCES.md)

## ARCHIV: Objects

An endless feed of objects, one to a card. Tap one and its card grows to fill the screen while the object stays where it is.

- The header is a round panel in the cards' colour with the feed passing behind it, so joining and parting are only two shapes sliding over each other. The one thing worked out is how far the hairline is drawn in (`depthBehind` in `flight.ts`).
- There is one card per object, and each hops ahead to its next turn while far off screen. The feed is endless and nothing is loaded or recycled.
- A single value `p` opens a card. The panel's edges, the neighbours stepping aside, the object and the words all follow it, so it can be caught anywhere.
- The original slides a sheet with a second copy of the object over the feed. Here the object is one view and stays put.

Key files: `flight.ts`, `card.tsx`, `header.tsx`, `page.tsx`.

[Code](../apps/expo/src/demos/archiv) · [Picture sources](../apps/expo/assets/archiv/SOURCES.md)

## Blinkit: Category browsing & product cards

Category browsing: a grid under a liquid-glass header, a listing, and product cards that zoom out of the tapped tile and snap to full screen as you scroll into them.

- Product cards sit side by side in a pager. Scrolling past a point snaps the card out to fill the screen, with its corners landing under the display's. Scrolling back or pulling down returns it (`product-page.tsx`, `product-pager.tsx`).
- Cards on each side of the current one are kept built, so quick swipes never reach one that isn't there.
- Glass buttons mount with no glass and switch it on, which plays the system's own appearing animation (`glass.tsx`).
- The listing is pushed like a native screen, with an edge swipe back.

Key files: `product-pager.tsx`, `product-page.tsx`, `product-tile.tsx`, `listing.tsx`, `home.tsx`, `glass.tsx`.

[Code](../apps/expo/src/demos/blinkit) · [Picture sources](../apps/expo/assets/blinkit/SOURCES.md)

## ChatGPT: Composer & thinking slider

The composer: it grows with the keyboard, opens a thinking-effort slider over it, and sends each message up into its bubble.

- The composer is a pill that widens and grows a second row as the keyboard rises. Every button is pinned to an edge, so only the frame and the text move (`composer.tsx`).
- The keyboard's own motion fits a critically damped spring of about 26 rad/s. The demo starts that spring as soon as the keyboard announces a move, and uses the real frame-by-frame values whenever they arrive (`use-keyboard-motion.ts`).
- The slider sits on liquid glass, swells about 2% under a finger and snaps with haptics (`effort-slider.tsx`).
- A sent message is laid out once at its final spot, offset back to the composer and released. Sideways settles fast and upwards lags, so it travels in an arc (`message-flight.tsx`).
- Replies are canned hipster ipsum, streamed word by word. Nothing goes over the network.

Key files: `composer.tsx`, `effort-slider.tsx`, `message-flight.tsx`, `use-keyboard-motion.ts`, `glass/`.

[Code](../apps/expo/src/demos/chatgpt)

## ChatGPT: Tactile blob

The voice-mode orb: a circle of sky that you can tap, stretch and throw between the middle of the screen and the composer.

- It is one circle in a full-screen Skia canvas. A runtime shader paints the sky: a noise field looked up through more noise, cut into four colours (`sky.ts`).
- A single matrix moves and squashes it, so it is sharp at any size (`orb.tsx`).
- Position and size run on separate springs, which is why it lands without a wobble yet overshoots its size.
- The stretch is the gap between a rubber-banded finger and a tail that chases it.
- It rides on the keyboard with the composer. It shares no code with `chatgpt`.

Key files: `sky.ts`, `orb.tsx`, `composer.tsx`, `transcript.tsx`.

[Code](../apps/expo/src/demos/chatgpt-voice)

## Corner: A friend’s places

A friend's page of places and photos. View all photos and the profile slides off for a page of years to swipe through.

- One value takes the profile to the photos. The pages go the whole width of the screen and their title rows only 25 pt, both fading, over a wash that stays where it is (`index.tsx`).
- The big name in the title row is a second one, faded in when the first has gone under the row, as in the app.
- Years change in two ways (`use-years.ts`). A swipe moves the pages side by side, a tap fades the new one in on the spot, and either way the names slide along with a value of their own.
- All years are built shortly after the screen has opened, one at a time.
- Under each row of cards three dots are large. Which one is lit changes as the page crosses the middle, and the row of dots moves up only once the page is at rest (`dots.tsx`).
- The soft dark foot of a list's cover is part of the picture file, so nothing is blurred live.

Key files: `index.tsx`, `use-years.ts`, `photos-page.tsx`, `profile-page.tsx`, `dots.tsx`.

[Code](../apps/expo/src/demos/corner/profile) · [Picture sources](../apps/expo/assets/corner/SOURCES.md)

## Corner: Vibe search

Searching a map by mood. Matches pop up on the map, and a drawer brings up their photos while the map makes room.

- One value, `top`, places the drawer. The sheet, the chips and the location button are fixed to it, and the two headers and the sky card only fade (`use-stage.ts`).
- The map gets no camera call while you drag. The whole `MapView` is moved at half the drawer's speed, which keeps the middle of what you can still see of it in place.
- One pan serves both the drawer and the cards in it, and hands over from one to the other without letting go.
- Apple's map gets Corner's colours from polygons laid on it, which MapKit draws under the street names and the pins (`map.tsx`). The parks are real outlines from OpenStreetMap.
- What it finds is made up.

Key files: `use-stage.ts`, `map.tsx`, `drawer.tsx`, `place-card.tsx`, `vibe-card.tsx`, `parks.ts`.

[Code](../apps/expo/src/demos/corner/search) · [Picture sources](../apps/expo/assets/corner/SOURCES.md)

## Cosmos: Inspired shopping

The shop tab and the way into a product. A picture grows out of the row into its own page while the tab bar melts into three buttons.

- Three springs place the picture and one value says how far along it is. The title, dots and Shop button keep their size and hang off its corners (`flight.ts`, `page.tsx`).
- The tab bar and a page's buttons are one bar: three pieces of glass in one `GlassContainer`, whose places are mixed from two values, so they run together like drops (`bar.tsx`).
- The fold and the thumbnail in the header are set off by how much of the picture is left under the header.
- Going back slides the page off, as the app does. Pulling the picture down flies it home, which is an addition.
- Pictures at the foot of a page open over it the same way, to any depth (`host.tsx`).
- The products are made up. The posters are real, and so are the names on the brand cards.

Key files: `flight.ts`, `page.tsx`, `bar.tsx`, `host.tsx`, `shop.tsx`.

[Code](../apps/expo/src/demos/cosmos) · [Picture sources](../apps/expo/assets/cosmos/SOURCES.md)

## Crouton: Recipe scaling

The recipe page and its scale panel. Set how many times over, how many it should feed, or how much of one ingredient you have.

- The recipe holds one number, the scale. Amount, servings and a picked ingredient are three units to show it in, so slider, field, pill and list can't disagree. `quantity.ts` also writes the fractions.
- Slider, segments and menus are SwiftUI's through `@expo/ui`.
- The photo is the one the app uses, which is CC0.

Key files: `quantity.ts`, `scale-panel.tsx`, and one folder up `recipe-page.tsx`, `use-recipe.ts`, `controls.ios.tsx`.

[Code](../apps/expo/src/demos/crouton/scaling) · [Picture sources](../apps/expo/assets/crouton/SOURCES.md)

## Crouton: Step by step

The method, one step at a time: what the green Start button brings up. It opens with the steps already up, and closing them leads to the recipe page.

- Ingredient words show their amount in a glass bubble placed from the paragraph's own line metrics (`bubble.tsx`).
- Times open the timer already filled in (`use-timer.ts`).
- The ingredient list and the timer are the system's sheets, left low enough to turn the page behind them (`sheets.ios.tsx`).
- It shares its state with `crouton-scaling`, so a recipe scaled first is cooked scaled.

Key files: `cooking.tsx`, `bubble.tsx`, `sheets.ios.tsx`, `use-timer.ts`, `timer-pill.tsx`.

[Code](../apps/expo/src/demos/crouton/steps) · [Picture sources](../apps/expo/assets/crouton/SOURCES.md)

## District: Movie cards & seat map

Movie booking: cards that zoom out of the poster and play the trailer, a language sheet, showtimes, and a seat map you can pinch.

- The movie card works like Blinkit's product card: a pager of cards that snap to full screen as you scroll (`movie-pager.tsx`, `movie-page.tsx`). The trailer plays through `expo-video` and stops when something is pushed on top.
- The language sheet is the system's through `@expo/ui`, with React Native rows inside (`language-sheet.tsx`).
- The hall is drawn once at scale 1 and transformed, with a mini-map and row letters that ride along (`seats.tsx`).
- Pages inside the demo are pushed by its own `pushed.tsx`.
- Film data in `movies.generated.ts` comes from TMDB's public pages.

Key files: `movie-pager.tsx`, `movie-page.tsx`, `seats.tsx`, `showtimes.tsx`, `language-sheet.tsx`, `pushed.tsx`.

[Code](../apps/expo/src/demos/district)

## Eimi: Welcome loop

The flashcard app's welcome screen, which is one animation on a loop.

- A slot-machine reel of words lands askew and springs upright. The answer shrinks into an empty card, the card is picked and bursts into colour, and a wall of cards starts to drift.
- The whole loop is a list of timeouts in `index.tsx`.
- The fonts, Fredoka and Nunito, load inside the demo.

Key files: `index.tsx` (the timetable), `words.tsx`, `cards.tsx`, `logo.tsx`.

[Code](../apps/expo/src/demos/eimi)

## Everyplace: Onboarding

Five onboarding pages that explain a place-saving app: tiles bursting out, pills taking turns, notes piling up, lists forming, and a ring of apps.

- All five pages are painted into one Skia canvas by plain functions of time (the `scene-*.ts` files), so nothing has to be started, stopped or reset.
- Which page you see is one spring, and a page's distance from it sets its slide, blur and fade.
- Things coming into focus use small bounded blur layers that vanish once sharp (`soft` in `draw.ts`), which keeps it at full frame rate.

Key files: `index.tsx`, `draw.ts`, `kit.ts`, `scene-places.ts`, `scene-focus.ts`, `scene-notes.ts`, `scene-groups.ts`, `scene-orbit.ts`.

[Code](../apps/expo/src/demos/everyplace) · [Picture sources](../apps/expo/assets/everyplace/SOURCES.md)

## Family: Browse NFTs

The wallet's NFT sheet. One piece of art is big above its details, a tile in a carousel, or edge to edge.

- One art view serves all three states and only its transform changes, so its looping video never restarts.
- The sheet takes each piece's colour.
- Details scroll under a compact header.

Key files: `index.tsx`, `details.tsx`, `theme.ts` (the pieces and their colours).

[Code](../apps/expo/src/demos/family-nfts)

## Family: Morphing tray

The wallet's action button. It swells into a tray of Send, Swap and Receive, and the tray grows on into the whole screen.

- Button, tray and the full screens are one black view whose frame is a function of two shared values, `tray` and `screen`, so every move can be caught, dragged down or reversed.
- What is inside is laid out once and only scaled. The layers crossfade, the outgoing one on top.
- The type is Figtree.

Key files: `index.tsx`, `tray.tsx`, `screens.tsx`, `wallet.tsx`.

[Code](../apps/expo/src/demos/family-tray) · [Picture sources](../apps/expo/assets/family-tray/SOURCES.md)

## GOAT: Skate store & shoe wheel

A skate store's grid and a shoe's page. A pager and a small wheel at the edge move each other.

- The black page is always there, parked below the screen with all fifteen shoes in one vertical pager, and slides up on a critically damped spring. Nothing flies out of the grid, in the app either.
- Pager and wheel are two native scroll views, and whichever a finger moved last leads. The pager only hands the wheel its new place as a shoe crosses the middle, while the wheel swaps the shoe on the spot (`page.tsx`, `scrubber.tsx`).
- The neighbours are the same card further away, dimmed by a cosine read off a recording.
- The sky and the two lights are shaders drawn once (`lights.tsx`). The sky's noise was searched for, so that light and dark fall where they do in the app.
- The shoes are real Vans. Prices are made up.

Key files: `page.tsx`, `scrubber.tsx`, `store.tsx`, `lights.tsx`.

[Code](../apps/expo/src/demos/goat) · [Picture sources](../apps/expo/assets/goat/SOURCES.md)

## Granola: Ask anything under frost

A list of meetings and a pane of frosted glass that slides up over it with the keyboard.

- The frost never fades. The pane is one blur of constant strength the size of the screen, and it slides (`pane.tsx`).
- One spring, measured on a recording, takes it both ways. Button and finger move the same shared value, so it can be caught on the way.
- Inside it the composer stands on the keyboard, so on the way in the two moves add up.
- Chat History is SwiftUI's own sheet, bar and search field (`history.ios.tsx`), built once out of sight so its first opening doesn't hold up the composer.
- It is separate from `granola-crunched` and shares only the icon and one font file. Names, meetings and chats are made up.

Key files: `pane.tsx`, `composer.tsx`, `history.ios.tsx`, `meetings.tsx`, `thread.tsx`.

[Code](../apps/expo/src/demos/granola/frosty) · [Picture sources](../apps/expo/assets/granola-frosty/SOURCES.md)

## Granola: Crunched, a paper year in review

The notes app's paper year in review: a stack of seven sheets, each torn off to show the next.

- One fold moves at a time (`book.ts`).
- The page isn't a snapshot. It stays live inside a box whose edge runs along the fold, turned with it while the page is turned back (`sheet.tsx`).
- The part turned over is one shader that looks up the mirror point across the fold (`flap.tsx`). Angle, easing and shading were measured on a recording.
- The finger holds the corner, and the fold is halfway between the two.
- After the last sheet the stack is put back unseen under a blank cover.
- Each page's entrance is a function of one clock.
- The name and figures are made up. The big letters are a free font reshaped to fit.

Key files: `book.ts`, `sheet.tsx`, `flap.tsx`, `cover.tsx`, `letters.tsx`.

[Code](../apps/expo/src/demos/granola/crunched) · [Picture sources](../apps/expo/assets/granola-crunched/SOURCES.md)

## Ivy: Yesterday

The planner's recap of a finished day. A past day lands as a list that says "All Done", then turns into its recap.

- The day names re-space and drop to the middle, rings of light swell out, three stars spin up out of them, and the stats and timeline arrive in turn.
- One `reveal` value from 0 to 1 drives the whole build. `seg()` in `theme.ts` slices it per element.
- Pull the day down to dock it under Review.

Key files: `index.tsx`, `recap.tsx`, `sparkles.tsx`, `theme.ts`.

[Code](../apps/expo/src/demos/ivy)

## Kaeruchi: Pixel pet handheld

The habit pet's pink handheld on its kitchen screen. Three buttons drive a slow green LCD.

- The LCD is really 100 by 156 pixels. A worklet stamps bitmaps into a byte array thirty times a second, and each pixel takes a few of those ticks to darken or clear. Every ghost, smear and fade comes from that (`lcd.ts`, pictures in `sprites.ts`).
- A small shader turns those bytes into glass.
- The case is painted once into two textures (`case.ts`) and a second shader sways one light over it (`shaders.ts`). Tilting the phone leans it further.
- Buttons act as they go down.
- Ticking all five tasks takes Pip to level 2. "GO TO MEADOW" wipes the scene and lands back in the kitchen.

Key files: `lcd.ts`, `sprites.ts`, `shaders.ts`, `case.ts`, `index.tsx`.

[Code](../apps/expo/src/demos/kaeruchi)

## Kissaten: A letter, then a little tour

A coffee app's first run: a letter that appears word by word, then speech bubbles that show the way round.

- Every word of the letter reads one shared clock, 80 ms apart, so a tap can run it to the end (`letter.tsx`).
- The night page lies over the paper one and fades off, with the wordmark in the same place on both. It is that way round because glass goes dead under a parent that fades.
- Home and profile sit side by side and slide as one strip, which a finger can take hold of. The home page's bubbles are not on the strip, so they stay put while it leaves (`index.tsx`).
- The bubbles only fade. What moves is the waving hand.
- A bubble's shadow has its own view, because iOS draws a `boxShadow` over a child that sticks out, here the tail (`hint.tsx`).
- The sheet is the system's page sheet, and its pictures fade in the first time as if they were loading.
- The letter was written for this demo.

Key files: `letter.tsx`, `index.tsx`, `hint.tsx`, `brewer-sheet.tsx`, `profile.tsx`.

[Code](../apps/expo/src/demos/kissaten) · [Picture sources](../apps/expo/assets/kissaten/SOURCES.md)

## LCKDN: Barbed wire

A strand of barbed wire across the auto-invest page that you can grab, pull and let go.

- The strand is 49 nodes on a string. Bends travel along it as a wave whose speed, stiffness and drag were fitted to a recording frame by frame (`physics.ts`).
- Sideways it can't stretch, so every barb slides along with a pull.
- It steps at 480 Hz on the UI thread, and its clock stops when the wire is still.
- The page has one manually activated pan that takes a touch only near the strand and leaves the rest to the scroll view.
- The barbs are photographs of real wire turned into silhouettes.

Key files: `physics.ts`, `wire.tsx`, `index.tsx`.

[Code](../apps/expo/src/demos/lckdn/wire) · [Picture sources](../apps/expo/assets/lckdn-wire/SOURCES.md)

## LCKDN: Stat calendar

A monospaced stats screen with a calendar of dots, sized by minutes lost.

- One pan gesture on the dots does three jobs: tap a day, swipe the month, hold to scrub (`dots.tsx`).
- A time/invested toggle morphs every dot.
- A frosted day sheet pages sideways between days and drags to full height (`receipt.tsx`).
- All three months of data are generated in `data.ts`, with a handful of days pinned to the numbers the original shows.

Key files: `dots.tsx`, `receipt.tsx`, `data.ts`, `index.tsx`.

[Code](../apps/expo/src/demos/lckdn)

## Luma: Events list & zoom into an event

The events tab. The bar shows the day you have scrolled to, and an event page grows out of its thumbnail.

- Each date heading hands over to the next, tied to the scroll offset rather than timed (`home.tsx`).
- The event page is one view, scaled and moved so its poster lies exactly on the thumbnail. It shrinks back on a right swipe or a pull down (`event-page.tsx`).
- The page's colours are its own poster at 36 px, blurred and slowly drifting.
- The glass Share button stretches into a pass and Share capsule in SwiftUI (`page-actions.ios.tsx`), and a registration sheet turns into a ticket.
- The map is Apple Maps through `react-native-maps` (free, no key, in Expo Go). It is made only once the page has landed, because creating one drops frames, and it gets its pin after you register (`map.tsx`).
- The row of guests has real gaps cut out with a mask rather than painted borders (`faces.tsx`).
- The events, people and posters are made up. The neighbourhoods are real.

Key files: `home.tsx`, `event-page.tsx`, `page-actions.ios.tsx`, `map.tsx`, `faces.tsx`, `register-sheet.tsx`.

[Code](../apps/expo/src/demos/luma)

## Mooligan: 3D card box & binders

The collection side of the same app: a cardboard box that turns to face you, binders that open into grids, and an add-to-binder sheet.

- The box is made of plain views, each face a rectangle sheared by a 2D matrix (`box.tsx`). It turns and opens its rarity breakdown.
- A binder's page grows into a grid whose first four tiles start in its four pockets (`binder-grid.tsx`).
- A tile grows into the whole card screen and takes the card back when you close it (`card-zoom.tsx`).
- Ticking a binder in the add sheet drops the card into it (`add-sheet.tsx`).
- The big moves share one SwiftUI-style spring (`motion.ts`).

Key files: `box.tsx`, `binder-grid.tsx`, `card-zoom.tsx`, `add-sheet.tsx`, `motion.ts`.

[Code](../apps/expo/src/demos/binders-decks/gallery)

## Mooligan: Foil card & thumbnail scrubber

The card screen: one card that leans in 3D, over a liquid-glass scrubber with a magnifying lens. Modelled on Mooligan's card scrubber, with 40 Lorcana cards in place of Magic ones.

- The card leans whichever way you push it, turns to its neighbour on a flick or a long pull, and pinches up over the whole screen like a photo in a feed.
- The holo shimmer is a quiet Skia shader (`foil.ts`).
- As you scrub, a preview card swings under your thumb and flies up to replace the main card when you let go (`preview.tsx`). The scrubber ticks with haptics.
- The menu button leads to the other side of the app, `binders-decks-gallery`.
- The card list in `cards.generated.ts` is generated.

Key files: `foil-card.tsx`, `foil.ts`, `scrubber.tsx`, `scrub.ts`, `preview.tsx`, `cards-view.tsx`.

[Code](../apps/expo/src/demos/binders-decks)

## mrmr: Swipeable group rooms

Community chats: a chats list, rooms you swipe between, group details and direct messages.

- During a swipe everything runs on the UI thread off the pages' scroll offset: the underline slides and stretches between tab widths, the labels brighten, and the strip scrolls to keep the underline centred. React only hears about it once a page settles (`room-pager.tsx`).
- Screens inside the demo are pushed by its own `pushed.tsx`.
- The design is flat, to match the original. The one place with liquid glass is the sheet for a long-pressed message, which is SwiftUI on iOS (`message-sheet.ios.tsx`).
- Everything on screen comes from the placeholder arrays in `data.ts`. Sending, reacting, replying and deleting edit the local copy.

Key files: `room-pager.tsx`, `community.tsx`, `chats.tsx`, `dm.tsx`, `details.tsx`, `pushed.tsx`.

[Code](../apps/expo/src/demos/mrmr) · [Picture sources](../apps/expo/assets/mrmr/SOURCES.md)

## Pass: Password lock

A "Set your password" card with a combination lock on top. A design study for the web by Adheeb Hameed, not a released app, laid out here for a phone.

- The lock is drawn in Skia, with reels that motion-blur as they roll. Every rule you meet solves one reel (`lock.tsx`).
- The checklist expands under the field, then folds into "Strong password" (`checklist.tsx`).
- The password dots and the caret are drawn by hand over an invisible `TextInput` (`field.tsx`).

Key files: `lock.tsx`, `checklist.tsx`, `field.tsx`, `index.tsx`.

[Code](../apps/expo/src/demos/pass)

## Pinterest: Pins & board tabs

The home feed, its board tabs and the way into a pin.

- Three springs place the picture (`x`, `y` and its size, in `flight.ts`) and everything else hangs off it. The page is drawn at the picture's scale and the feed behind is zoomed about it, so a flight can be caught, dragged or reversed at any point.
- The grid is laid out by a function (`layout.ts`), so a pin's place is known without measuring. The feed scrolls itself behind the page to have the pin you swiped to on screen.
- Pins under an open pin open over it the same way, to any depth (`pin-host.tsx`).
- The pictures are real photographs, mostly CC0. Titles, people and brands are made up.

Key files: `flight.ts`, `layout.ts`, `pin-host.tsx`, `pin-page.tsx`, `board-page.tsx`, `header.tsx`.

[Code](../apps/expo/src/demos/pinterest) · [Picture sources](../apps/expo/assets/pinterest/SOURCES.md)

## Places: Map pins & flip card

Photo pins on a dark map of Manhattan. A pin grows into a card, and the card flips over. The original is a prototype by Andrey Rybin, not a released app.

- The map is a picture drawn from OpenStreetMap data and cut into tiles, moved by three shared values. Every pin projects itself from the same three (`pinAt` in `theme.ts`), so pins held at the edges keep up with the finger.
- The card's frame is worked out from wherever its pin is, so it opens and closes while the map moves.
- The card's two faces each turn inside a flat wrapper (`card.tsx`).
- The places are made up. The photographs are from Wikimedia Commons.

Key files: `map.tsx`, `pin.tsx`, `card.tsx`, `sticker.tsx`, `theme.ts`.

[Code](../apps/expo/src/demos/places) · [Picture sources](../apps/expo/assets/places/SOURCES.md)

## Polymarket: Watch and chat

A live match's Game and Chat pages. The players and scores stay on screen and turn into a scoreboard as you swipe.

- The pages slide as one strip, each with its own copy of the buttons, while the players and scores are a panel lying over both. Every place, size and fade in it, the header's light and the segment's thumb are functions of one value, `page`, measured frame by frame (`panel.tsx`), so the hand-over can be stopped anywhere.
- A tap runs the curve read off a recording. A swipe hands its speed to a spring (`index.tsx`).
- The chat is a scroll view on its head. A new message opens from no height, which is what moves the others up (`message-row.tsx`). While you read further up, new ones wait behind a pill.
- With the keyboard up the scoreboard slides under the picture to make room.
- The app's type is Inter with its single-storey "a". React Native can't switch that on, so it is baked into the font file.
- Players, viewers and prices are made up, and nothing can be bought.

Key files: `panel.tsx`, `index.tsx`, `chat.tsx`, `message-row.tsx`, `chart.tsx`.

[Code](../apps/expo/src/demos/polymarket) · [Picture sources](../apps/expo/assets/polymarket/SOURCES.md)

## Psst: Cue card deck

The sign-in screen: a deck of seven cue cards you swipe through.

- The top card tilts as it is dragged, the stack moves up a place, and the screen and its text crossfade to the next card's colour.
- Flick up to hold a card at the top like a notification.
- Text and icons change colour together by being a mask over an animated fill (`index.tsx`).
- The wordmark is a traced vector path, from before the project's no-SVG rule.

Key files: `index.tsx`, `cards.tsx`, `wordmark.tsx`.

[Code](../apps/expo/src/demos/psst)

## Rex: Terminal panes & overview

Terminals on other machines: panes, tabs and the overview of a session.

- The overview is a camera over a grid of whole terminals. One `zoom` value takes it from every thumbnail to one of them filling the screen, and its neighbours slide off with it (`camera.ts`, `tab-tile.tsx`). Nothing is swapped at either end, so a pinch or a tap can be caught and turned round anywhere.
- Each tab keeps its pane position in one shared value, which moves the text, the corner map and the lit chip together.
- Programs draw rows of coloured text (`screen.ts`) over a made-up file system with a dozen commands (`shell.ts`). Nothing runs for real.
- Dark and light are the demo's own setting, passed to the glass, menus, keyboard and status bar directly, so the gallery stays dark. The change dissolves from a snapshot of the old look (`react-native-view-shot`).
- The machines, files and output are made up. The program marks are real.

Key files: `camera.ts`, `tab-tile.tsx`, `workspace.tsx`, `pane-view.tsx`, `screen.ts`, `shell.ts`.

[Code](../apps/expo/src/demos/rex) · [Picture sources](../apps/expo/assets/rex/SOURCES.md)

## Shop: Product cards & Add to cart

A store's card in the feed, the way into a product and the way into the cart.

- The page is one card laid out once at full size, and four springs measured on a recording place it: width, middle, top and height (`flight.ts`). The tile's own face lies over it and crossfades, so it can be caught, dragged or turned round anywhere. Behind it only the store's card shrinks.
- The back button is a piece of glass in the tab bar's `GlassContainer` that follows the page, so the two part and join like drops. A small blur over the icons does the rest (`bar.tsx`).
- Products under a page open over it the same way.
- Add to cart starts everything on the UI thread from one timetable (`TOSS` in `theme.ts`). The cart button comes out of the bar, a card rises out of the picture, flies in a straight line and drops into the basket, and the button swells (`toss.tsx`).
- The sheet is the system's, floating, with the app's lighter dimming in place of iOS's (`cart-sheet.tsx`, `dim.tsx`).
- Amounts are added up in cents. Checking out only empties the cart. The store and its prices are made up.

Key files: `flight.ts`, `page.tsx`, `bar.tsx`, `toss.tsx`, `cart-sheet.tsx`, `dim.tsx`.

[Code](../apps/expo/src/demos/shop) · [Picture sources](../apps/expo/assets/shop/SOURCES.md)

## Shop: Surprise me

The gift finder: an endless board that shrinks, curls up into a snow globe, and opens on one collection.

- The endless board, the wall it shrinks to, the globe and the snow are one Skia picture, drawn from a dozen shared values (`board-canvas.tsx`).
- Close up, cards are drawn one by one with their words. From half size down a shader takes over, which traces every point of the screen back to a longitude and latitude and reads those as a place on the wall. Bending the wall is one number that goes from 0 to the globe's curvature (`scene.ts`).
- "Surprise me" is one timetable (`SURPRISE` in `theme.ts`), and a finger can cut it short at any point: turn the globe, let go, and it opens on the nearest card.
- A collection is a zoom of the board into one card. Its products are views that come out by their distance from the middle, all on one value, so back runs it in reverse from wherever it is.
- The stores are made up.

Key files: `board-canvas.tsx`, `scene.ts`, `snow.ts`, `use-board.ts`, `use-kit.ts`, `products.tsx`.

[Code](../apps/expo/src/demos/shop/surprise) · [Picture sources](../apps/expo/assets/shop-surprise/SOURCES.md)

## Spotify: Peeking modal

The player and its "Saved in" sheet, which peeks up far enough for a quick choice and pulls out to the whole list.

- One value, `y`, places the sheet where its contents start. The Cancel and Done row, the search field and the green button are read off it, so they turn round with the finger (`headAt`, `searchAt` and `doneAt` in `theme.ts`, measured frame by frame).
- The sheet's edge runs ahead of the contents by as much as the top row has come in, so what is under the finger stays there.
- List and sheet share one drag. Until the sheet is all the way up, every scroll event puts the list back where it was (`use-sheet.ts`).
- Coming up, settling and leaving are one critically damped spring. A sheet that leaves keeps the shape it had.
- The search field opens with transforms only, so no row is laid out again.
- The song has no sound. Song, people and playlists are made up.

Key files: `use-sheet.ts`, `sheet.tsx`, `theme.ts`, `player.tsx`, `use-song.ts`.

[Code](../apps/expo/src/demos/spotify) · [Picture sources](../apps/expo/assets/spotify/SOURCES.md)

## SSENSE: Filters

The shop's sort and filter panel, black on white.

- The black bar opens a white sheet of large options. Choosing one swaps the grid for "LOADING ITEMS" at once and fades the new order in.
- The header hides point for point with the scroll once you have gone far enough one way (`onScroll` in `index.tsx`).
- The products are CC BY photographs of real garments, cut off their backdrops. The designers are made up.

Key files: `index.tsx`, `sheet.tsx`, `header.tsx`, `grid.tsx`.

[Code](../apps/expo/src/demos/ssense) · [Picture sources](../apps/expo/assets/ssense/SOURCES.md)

## Structured: Day to week

The daily planner's day and week. Pull the day down and it becomes the week; the + swells into a new task.

- One value, `pull`, is how far the day's sheet is dragged down. Sheet, card, week and dots are functions of it (`day-sheet.tsx`, `index.tsx`), so it can be stopped or turned round anywhere, and it lands on a spring fitted to a recording. Below zero the same value scrolls the day.
- The title is SwiftUI's `numericText`, which runs on its own clock once the drag passes a point.
- Weeks are pages past one shared value, and the day changes as a page crosses the middle. The week two pages away is built a moment later (`useDeferredValue`), so title and card don't wait for it.
- On the day itself a sideways swipe takes the row of sheets along, with two days ready either side (`use-days.ts`), and the week strip rolls over when it passes Saturday or Sunday. How that swipe feels is a guess.
- The + and the new-task sheet are one shape. A drop hangs in the air while iOS fetches the keyboard, which hides the hitch, then swells with it (`new-task.tsx`).
- The header takes any colour you pick, and the task is added to the day, its dots and its line in the week.
- Dates and the time are real, the tasks made up. The demo sets itself to light (glass, keyboard, status bar, sheet) while the gallery stays dark. All icons are SF Symbols.

Key files: `day-sheet.tsx`, `week.tsx`, `strip.tsx`, `use-days.ts`, `new-task.tsx`, `title.ios.tsx`.

[Code](../apps/expo/src/demos/structured) · [Picture sources](../apps/expo/assets/structured/SOURCES.md)

## ten ten: Onboarding & profile

Sign-up with the keyboard rising alongside each page, then the walkie-talkie home with your profile in a sheet.

- Whole pages push on an ease-out cubic. The keyboard rises or drops with them, and every footer rides on top of it.
- Only the visible page and the one sliding away are mounted, so answers live in `index.tsx`.
- Dialogs grow from 30% with a small overshoot and fade out fast (`popup.tsx`). "can't find the mail?" counts down to its resend (`dialogs.tsx`).
- On the home, one shared value drives the profile sheet, the camera's dim and the sheet's corners, which match the display's (`home.tsx`).
- The keyboard uses the same measured spring as `chatgpt` (`keyboard-motion.ts`).

Key files: `index.tsx`, `steps.tsx`, `popup.tsx`, `dialogs.tsx`, `home.tsx`, `profile.tsx`, `keyboard-motion.ts`.

[Code](../apps/expo/src/demos/tenten)

## Timepage: Fluid navigation

The calendar's way into a day. There is no screen change, only a zoom.

- List and day are the two ends of one zoom about the row you touched. The list goes from 1x to 2x, which pushes the rail, the handle and the + off the screen, while the day's page goes from 0.5x to 1x over it with no background of its own. The colour is the row's, risen over the list's text (`timeline.tsx`, `day-page.tsx`).
- Drag right, pull down or pinch to go back.
- Dates are real, counted from today. The appointments are made up.

Key files: `index.tsx`, `timeline.tsx`, `day-page.tsx`, `buttons.tsx`.

[Code](../apps/expo/src/demos/timepage)

## Treeo: App launch

The emoji voting game's first seconds, and a player's profile that builds itself.

- One clock runs from the black screen and everything on the page reads its place off it. The springs are plain functions of time (`spring` in `theme.ts`), fitted to a recording, so the gear can replay the launch by setting the clock back to 0.
- A profile hangs off a second clock the same way: ring, face, meter, then the numbers (`profile.tsx`).
- Once filled, the two upper panels run on their own timers (`players-panel.tsx`, `reactions-panel.tsx`).
- iOS cuts a text's glow off at the text's box, so the glowing signs carry padding with the same margin taken off again (`header.tsx`).
- The green and pink tiles are shaders. Players are made up.

Key files: `use-start.ts`, `theme.ts`, `profile.tsx`, `players-panel.tsx`, `reactions-panel.tsx`, `tile.tsx`.

[Code](../apps/expo/src/demos/treeo) · [Picture sources](../apps/expo/assets/treeo/SOURCES.md)

## X: Drawer animation

The side drawer. The feed slides aside as one rounded card and the menu fades up underneath.

- The card has the screen's own corner radius, looked up per device, so at rest its rounding sits exactly under the display's and the seam doesn't show.
- One shared value, the feed's sideways offset, drives everything on the UI thread. React doesn't re-render the screen while the drawer moves.
- A flick commits in its direction whatever the distance. Past the open position the feed follows the finger only a little.

Key files: `index.tsx`, `drawer-menu.tsx`, `home-feed.tsx`.

[Code](../apps/expo/src/demos/x-drawer)

## Yapa: Card pager & prices

A card scanner's list and card page. Swipe to the next card and the colours, price and chart follow.

- The page only fades over the grid. The tapped card is a third view that flies between tile and slot on one spring, so it can be turned round half-way (`index.tsx`).
- Pulling the page down from its top puts that same card in your hand and lets it go over the grid.
- Enlarged, the card stays put and only tilts in perspective under the finger (`large.tsx`).
- Only the cards follow the finger. As one crosses the middle, the wash (0.9 s) and the title, price and chart (0.4 s) each run to the new card, from whatever mixture is showing at that moment (`useBlend` in `wash.tsx`).
- Every chart is the same 121 points, so any line can turn into any other on the UI thread (`chart.tsx`).
- Price and badge are one SwiftUI row, so the badge slides as the digits roll (`rolling-price.ios.tsx`).
- Behind the page the grid scrolls itself to the card you are on. It opens by rarity with the card you own first, so that the first few pages differ in colour.
- The washes are made from the cards' own pictures. The cards are real, the prices made up.

Key files: `index.tsx`, `wash.tsx`, `chart.tsx`, `rolling-price.ios.tsx`, `large.tsx`, `grid.tsx`.

[Code](../apps/expo/src/demos/yapa) · [Picture sources](../apps/expo/assets/yapa/SOURCES.md)
