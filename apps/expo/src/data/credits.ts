/** Who made the original of each animation, and where to find them. */
export type CreditLinkKind = 'store' | 'beta' | 'site' | 'x' | 'post';

export interface CreditLink {
  kind: CreditLinkKind;
  /** What the row says: a site's address, an X handle, the app's name in the store. */
  label: string;
  url: string;
}

export interface Credit {
  /** The company or person behind the app. */
  by: string;
  /** What the app is, in a few words. */
  about?: string;
  links: CreditLink[];
}

const credits: Record<string, Credit> = {
  Corner: {
    by: 'Corner',
    about: 'Save and share favourite places',
    links: [
      { kind: 'store', label: 'corner: curate & share places', url: 'https://apps.apple.com/us/app/corner-curate-share-places/id1668282277' },
      { kind: 'site', label: 'corner.inc', url: 'https://www.corner.inc/' },
      { kind: 'x', label: '@buildyourcorner', url: 'https://x.com/buildyourcorner' },
    ],
  },
  Airbnb: {
    by: 'Airbnb',
    about: 'Book stays and trips',
    links: [
      { kind: 'store', label: 'Airbnb', url: 'https://apps.apple.com/us/app/airbnb/id401626263' },
      { kind: 'site', label: 'airbnb.com', url: 'https://www.airbnb.com/' },
      { kind: 'x', label: '@AirbnbEng', url: 'https://x.com/AirbnbEng' },
    ],
  },
  Structured: {
    by: 'unorderly',
    about: 'Visual daily planner',
    links: [
      { kind: 'store', label: 'Structured: Daily Planner Todo', url: 'https://apps.apple.com/us/app/structured-daily-planner-todo/id1499198946' },
      { kind: 'site', label: 'structured.app', url: 'https://structured.app/' },
      { kind: 'x', label: '@structured_app', url: 'https://x.com/structured_app' },
    ],
  },
  Treeo: {
    by: 'Mike Rundle',
    about: 'Emoji voting game',
    links: [
      { kind: 'site', label: 'treeo.game', url: 'https://treeo.game/' },
      { kind: 'x', label: '@flyosity', url: 'https://x.com/flyosity' },
      { kind: 'x', label: '@treeo', url: 'https://x.com/treeo' },
    ],
  },
  Shop: {
    by: 'Shopify',
    about: 'Shopping and package tracking',
    links: [
      { kind: 'store', label: 'Shop: Track, Pay, Discover', url: 'https://apps.apple.com/us/app/shop-track-pay-discover/id1223471316' },
      { kind: 'site', label: 'shop.app', url: 'https://shop.app/' },
      { kind: 'x', label: '@shop', url: 'https://x.com/shop' },
    ],
  },
  Spotify: {
    by: 'Spotify',
    about: 'Music and podcasts',
    links: [
      { kind: 'store', label: 'Spotify: Music and Podcasts', url: 'https://apps.apple.com/us/app/spotify-music-and-podcasts/id324684580' },
      { kind: 'site', label: 'spotify.com', url: 'https://www.spotify.com/' },
      { kind: 'x', label: '@Spotify', url: 'https://x.com/Spotify' },
    ],
  },
  Granola: {
    by: 'Granola',
    about: 'AI meeting notes',
    links: [
      { kind: 'store', label: 'Granola - AI Meeting Notes', url: 'https://apps.apple.com/us/app/granola-ai-meeting-notes/id6739429409' },
      { kind: 'site', label: 'granola.ai', url: 'https://www.granola.ai/' },
      { kind: 'x', label: '@meetgranola', url: 'https://x.com/meetgranola' },
    ],
  },
  Polymarket: {
    by: 'Polymarket',
    about: 'Prediction market',
    links: [
      { kind: 'store', label: 'Polymarket: Trade Live Sports', url: 'https://apps.apple.com/us/app/polymarket-trade-live-sports/id6648798962' },
      { kind: 'site', label: 'polymarket.com', url: 'https://polymarket.com/' },
      { kind: 'x', label: '@polymarket', url: 'https://x.com/polymarket' },
    ],
  },
  Kissaten: {
    by: 'Aziz Firat',
    about: 'Coffee recipes and brew timer',
    links: [
      { kind: 'store', label: 'kissaten - coffee brewing', url: 'https://apps.apple.com/us/app/kissaten-coffee-brewing/id6749248723' },
      { kind: 'site', label: 'kissaten.club', url: 'https://kissaten.club/' },
      { kind: 'x', label: '@azizfirat', url: 'https://x.com/azizfirat' },
    ],
  },
  GOAT: {
    by: 'GOAT',
    about: 'Sneaker and apparel marketplace',
    links: [
      { kind: 'store', label: 'GOAT - Sneakers & Apparel', url: 'https://apps.apple.com/us/app/goat-sneakers-apparel/id966758561' },
      { kind: 'site', label: 'goat.com', url: 'https://www.goat.com/' },
      { kind: 'x', label: '@goatapp', url: 'https://x.com/goatapp' },
    ],
  },
  Cosmos: {
    by: 'Cosmos',
    about: 'Save and discover visual inspiration',
    links: [
      { kind: 'store', label: 'Cosmos: Search & Discover', url: 'https://apps.apple.com/us/app/cosmos-search-discover/id1577975475' },
      { kind: 'site', label: 'cosmos.so', url: 'https://www.cosmos.so/' },
      { kind: 'x', label: '@thecosmos', url: 'https://x.com/thecosmos' },
    ],
  },
  Amie: {
    by: 'Amie',
    about: 'Calendar and to-dos',
    links: [
      { kind: 'store', label: 'Amie - Todos, calendar', url: 'https://apps.apple.com/us/app/amie-todos-calendar/id1548277133' },
      { kind: 'site', label: 'amie.so', url: 'https://amie.so/' },
      { kind: 'x', label: '@tryamie', url: 'https://x.com/tryamie' },
    ],
  },
  Amy: {
    by: 'Chris Raroque',
    about: 'Food journal that counts calories',
    links: [
      { kind: 'store', label: 'Amy Food Journal', url: 'https://apps.apple.com/us/app/amy-food-journal/id6753904989' },
      { kind: 'site', label: 'amyfoodjournal.com', url: 'https://www.amyfoodjournal.com/' },
      { kind: 'x', label: '@raroque', url: 'https://x.com/raroque' },
    ],
  },
  Yapa: {
    by: 'Jordan Morgan',
    about: 'Pokémon card scanner and collection',
    links: [
      { kind: 'store', label: 'Yapa: Card Scanner & Collector', url: 'https://apps.apple.com/us/app/yapa-card-scanner-collector/id6789696926' },
      { kind: 'site', label: 'yapatcg.com', url: 'https://yapatcg.com/' },
      { kind: 'x', label: '@JordanMorgan10', url: 'https://x.com/JordanMorgan10' },
    ],
  },
  ARCHIV: {
    by: 'David McGillivray',
    about: 'Identify and collect everyday objects',
    links: [
      { kind: 'beta', label: 'TestFlight', url: 'https://testflight.apple.com/join/jkXB6YX3' },
      { kind: 'site', label: 'archiv.systems', url: 'https://www.archiv.systems/' },
      { kind: 'x', label: '@dmcgco', url: 'https://x.com/dmcgco' },
    ],
  },
  Rex: {
    by: 'Superlogical',
    about: 'Your computers’ terminals on iPhone',
    links: [
      { kind: 'store', label: 'Rex by Superlogical', url: 'https://apps.apple.com/us/app/rex-by-superlogical/id6813649254' },
      { kind: 'site', label: 'superlogical.com', url: 'https://www.superlogical.com/' },
      { kind: 'x', label: '@superlogical', url: 'https://x.com/superlogical' },
    ],
  },
  LCKDN: {
    by: 'Alex Burdin',
    about: 'Charges for wasted time, invests it',
    links: [
      { kind: 'site', label: 'app.lckdn.com', url: 'https://app.lckdn.com/' },
      { kind: 'x', label: '@buburdin', url: 'https://x.com/buburdin' },
    ],
  },
  Pinterest: {
    by: 'Pinterest',
    about: 'Discover and save ideas',
    links: [
      { kind: 'store', label: 'Pinterest', url: 'https://apps.apple.com/us/app/pinterest/id429047995' },
      { kind: 'site', label: 'pinterest.com', url: 'https://www.pinterest.com/' },
      { kind: 'x', label: '@Pinterest', url: 'https://x.com/Pinterest' },
    ],
  },
  Crouton: {
    by: 'Devin Davies',
    about: 'Recipe manager and meal planner',
    links: [
      { kind: 'store', label: 'Crouton: Recipe Manager', url: 'https://apps.apple.com/us/app/crouton-recipe-manager/id1461650987' },
      { kind: 'site', label: 'crouton.app', url: 'https://crouton.app/' },
      { kind: 'x', label: '@JustMeDevin', url: 'https://x.com/JustMeDevin' },
      { kind: 'x', label: '@_CroutonApp', url: 'https://x.com/_CroutonApp' },
    ],
  },
  Kaeruchi: {
    by: 'Egor Finko',
    about: 'Virtual pet for self-care habits',
    links: [
      { kind: 'store', label: 'Kaeruchi: Virtual Habit Pet', url: 'https://apps.apple.com/us/app/kaeruchi-virtual-habit-pet/id6848088598' },
      { kind: 'site', label: 'kaeruchi.com', url: 'https://kaeruchi.com/' },
    ],
  },
  Places: {
    by: 'Andrey Rybin',
    about: 'A prototype, not a released app',
    links: [
      { kind: 'site', label: 'andreirybin.com', url: 'https://andreirybin.com' },
      { kind: 'x', label: '@rybinandy', url: 'https://x.com/rybinandy' },
      { kind: 'post', label: 'Places, Map & Pins', url: 'https://x.com/rybinandy/status/2112514892813205801' },
    ],
  },
  Alyx: {
    by: 'Jordan Morgan',
    about: 'Caffeine tracker',
    links: [
      { kind: 'store', label: 'Caffeine Tracker: Alyx', url: 'https://apps.apple.com/us/app/caffeine-tracker-alyx/id6473840226' },
      { kind: 'site', label: 'alyxcaffeinetracker.com', url: 'https://alyxcaffeinetracker.com' },
      { kind: 'x', label: '@JordanMorgan10', url: 'https://x.com/JordanMorgan10' },
    ],
  },
  Everyplace: {
    by: 'Oliver Lukman',
    about: 'Saves places you love',
    links: [
      { kind: 'store', label: 'Everyplace — Save Your Spots', url: 'https://apps.apple.com/us/app/everyplace-save-your-spots/id6759034368' },
      { kind: 'site', label: 'everyplace.app', url: 'https://www.everyplace.app/' },
      { kind: 'x', label: '@subvolume', url: 'https://x.com/subvolume' },
      { kind: 'x', label: '@fromhobby', url: 'https://x.com/fromhobby' },
    ],
  },
  SSENSE: {
    by: 'SSENSE',
    about: 'Designer fashion shop',
    links: [
      { kind: 'store', label: 'SSENSE: Shop Designer Fashion', url: 'https://apps.apple.com/us/app/ssense-shop-designer-fashion/id1418754101' },
      { kind: 'site', label: 'ssense.com', url: 'https://www.ssense.com' },
      { kind: 'x', label: '@SSENSE', url: 'https://x.com/SSENSE' },
    ],
  },
  ChatGPT: {
    by: 'OpenAI',
    about: 'AI chat assistant',
    links: [
      { kind: 'store', label: 'ChatGPT', url: 'https://apps.apple.com/us/app/chatgpt/id6448311069' },
      { kind: 'site', label: 'chatgpt.com', url: 'https://chatgpt.com' },
      { kind: 'x', label: '@ChatGPT', url: 'https://x.com/ChatGPT' },
      { kind: 'x', label: '@OpenAI', url: 'https://x.com/OpenAI' },
    ],
  },
  Timepage: {
    by: 'Bonobo',
    about: 'Calendar and day planner',
    links: [
      { kind: 'store', label: 'Timepage: Calendar Planner', url: 'https://apps.apple.com/us/app/timepage-calendar-planner/id989178902' },
      { kind: 'site', label: 'bonobolabs.com', url: 'https://bonobolabs.com/timepage/' },
      { kind: 'x', label: '@Bonobo', url: 'https://x.com/Bonobo' },
    ],
  },
  Family: {
    by: 'Family',
    about: 'Ethereum wallet',
    links: [
      { kind: 'store', label: 'Family - Crypto Wallet', url: 'https://apps.apple.com/us/app/family-crypto-wallet/id1606779267' },
      { kind: 'site', label: 'family.co', url: 'https://family.co' },
      { kind: 'x', label: '@family', url: 'https://x.com/family' },
      { kind: 'x', label: '@benjitaylor', url: 'https://x.com/benjitaylor' },
    ],
  },
  Luma: {
    by: 'Luma',
    about: 'Event pages and invites',
    links: [
      { kind: 'store', label: 'Luma: Events & Invites', url: 'https://apps.apple.com/us/app/luma-events-invites/id1546150895' },
      { kind: 'site', label: 'luma.com', url: 'https://luma.com' },
      { kind: 'x', label: '@LumaHQ', url: 'https://x.com/LumaHQ' },
    ],
  },
  Alma: {
    by: 'Alma',
    about: 'Nutrition coach and food tracker',
    links: [
      { kind: 'store', label: 'Alma: Nutrition Coach', url: 'https://apps.apple.com/us/app/alma-nutrition-coach/id6736372798' },
      { kind: 'site', label: 'alma.food', url: 'https://www.alma.food/' },
      { kind: 'x', label: '@almaknowsfood', url: 'https://x.com/almaknowsfood' },
      { kind: 'x', label: '@RamiMatic', url: 'https://x.com/RamiMatic' },
    ],
  },
  Eimi: {
    by: 'Qunniao',
    about: 'Daily cards on chosen topics',
    links: [
      { kind: 'store', label: 'Eimi: Daily Cards', url: 'https://apps.apple.com/us/app/eimi-daily-cards/id6753215857' },
      { kind: 'site', label: 'eimi.tech', url: 'https://eimi.tech/' },
    ],
  },
  Ivy: {
    by: 'Semantical',
    about: 'Daily planner and focus timer',
    links: [
      { kind: 'store', label: 'Ivy: Plan. Do. Reflect.', url: 'https://apps.apple.com/us/app/ivy-plan-do-reflect/id6747921058' },
      { kind: 'site', label: 'semantical.com', url: 'https://semantical.com/' },
    ],
  },
  Psst: {
    by: 'Adrian Vatchinsky',
    about: 'AI cue cards for your day',
    links: [
      { kind: 'store', label: 'Psst Cue Cards', url: 'https://apps.apple.com/us/app/psst-cue-cards/id6753351183' },
      { kind: 'site', label: 'psst.4149.life', url: 'https://psst.4149.life' },
      { kind: 'x', label: '@AVatchinsky', url: 'https://x.com/AVatchinsky' },
    ],
  },
  Pass: {
    by: 'Adheeb Hameed',
    about: 'A design study, not a released app',
    links: [
      { kind: 'x', label: '@AdheebHameed', url: 'https://x.com/AdheebHameed' },
      { kind: 'post', label: 'Setting a password made delightful', url: 'https://x.com/AdheebHameed/status/2117624618790138146' },
    ],
  },
  Mooligan: {
    by: 'Jun Xiu Chan',
    about: 'Magic: The Gathering card companion',
    links: [
      { kind: 'site', label: 'mooligan.com', url: 'https://mooligan.com/' },
      { kind: 'x', label: '@NSJunXiu', url: 'https://x.com/NSJunXiu' },
    ],
  },
  'ten ten': {
    by: 'Ten Ten',
    about: 'Walkie-talkie app for friends',
    links: [
      { kind: 'store', label: 'ten ten - your friends, on tap', url: 'https://apps.apple.com/us/app/ten-ten-your-friends-on-tap/id1481768339' },
      { kind: 'x', label: '@tentenapp', url: 'https://x.com/tentenapp' },
      { kind: 'x', label: '@JuleComar', url: 'https://x.com/JuleComar' },
    ],
  },
  'mrmr: local communities': {
    by: 'Drizzle Studios',
    about: 'Chat for local communities',
    links: [
      { kind: 'store', label: 'mrmr: local communities', url: 'https://apps.apple.com/us/app/mrmr-local-communities/id6759035128' },
      { kind: 'site', label: 'mrmr.social', url: 'https://mrmr.social' },
    ],
  },
  District: {
    by: 'Zomato',
    about: 'Movies, events and dining',
    links: [
      { kind: 'store', label: 'District: Movies Events Dining', url: 'https://apps.apple.com/in/app/district-movies-events-dining/id6670536058' },
      { kind: 'site', label: 'district.in', url: 'https://www.district.in/' },
      { kind: 'x', label: '@district_india', url: 'https://x.com/district_india' },
    ],
  },
  Blinkit: {
    by: 'Blinkit',
    about: '10 minute delivery',
    links: [
      { kind: 'store', label: 'Blinkit: Groceries & more', url: 'https://apps.apple.com/in/app/blinkit-groceries-more/id960335206' },
      { kind: 'site', label: 'blinkit.com', url: 'https://blinkit.com' },
      { kind: 'x', label: '@letsblinkit', url: 'https://x.com/letsblinkit' },
    ],
  },
  X: {
    by: 'X Corp.',
    about: 'Social network, formerly Twitter',
    links: [
      { kind: 'store', label: 'X', url: 'https://apps.apple.com/us/app/x/id333903271' },
      { kind: 'site', label: 'x.com', url: 'https://x.com' },
      { kind: 'x', label: '@X', url: 'https://x.com/X' },
    ],
  },
};

/** The credit for an app, by the name it has in demos.ts. Nothing if we don't know. */
export function creditFor(app: string): Credit | undefined {
  return credits[app];
}
