import type { ComponentType } from 'react';

import { AirbnbScreen } from './airbnb';
import { AlmaScreen } from './alma';
import { AlyxOnboardingScreen, AlyxScreen } from './alyx';
import { AmieScreen } from './amie';
import { AmyScreen } from './amy';
import { ArchivScreen } from './archiv';
import { BindersDecksScreen, BindersGalleryScreen } from './binders-decks';
import { BlinkitScreen } from './blinkit';
import { ChatGPTScreen } from './chatgpt';
import { ChatGPTVoiceScreen } from './chatgpt-voice';
import { CornerProfileScreen } from './corner/profile';
import { CornerSearchScreen } from './corner/search';
import { CosmosScreen } from './cosmos';
import { CroutonScalingScreen, CroutonStepsScreen } from './crouton';
import { DistrictScreen } from './district';
import { EimiScreen } from './eimi';
import { EveryplaceScreen } from './everyplace';
import { FamilyNftsScreen } from './family-nfts';
import { FamilyTrayScreen } from './family-tray';
import { GoatScreen } from './goat';
import { GranolaCrunchedScreen } from './granola/crunched';
import { GranolaFrostyScreen } from './granola/frosty';
import { IvyScreen } from './ivy';
import { KaeruchiScreen } from './kaeruchi';
import { KissatenScreen } from './kissaten';
import { LckdnScreen } from './lckdn';
import { LckdnWireScreen } from './lckdn/wire';
import { LumaScreen } from './luma';
import { MrmrScreen } from './mrmr';
import { PassScreen } from './pass';
import { PinterestScreen } from './pinterest';
import { PlacesScreen } from './places';
import { PolymarketScreen } from './polymarket';
import { PsstScreen } from './psst';
import { RexScreen } from './rex';
import { ShopScreen } from './shop';
import { ShopSurpriseScreen } from './shop/surprise';
import { SpotifyScreen } from './spotify';
import { SsenseScreen } from './ssense';
import { StructuredScreen } from './structured';
import { TenTenScreen } from './tenten';
import { TimepageScreen } from './timepage';
import { TreeoScreen } from './treeo';
import { XDrawerScreen } from './x-drawer';
import { YapaScreen } from './yapa';

/**
 * Slug → full-screen demo. To add one: make `src/demos/<slug>/index.tsx`
 * exporting a screen, add its metadata to `src/data/demos.ts`, register it
 * here. No route changes needed.
 */
export const demoScreens: Record<string, ComponentType> = {
  'x-drawer': XDrawerScreen,
  chatgpt: ChatGPTScreen,
  blinkit: BlinkitScreen,
  district: DistrictScreen,
  mrmr: MrmrScreen,
  tenten: TenTenScreen,
  'binders-decks': BindersDecksScreen,
  'binders-decks-gallery': BindersGalleryScreen,
  pass: PassScreen,
  psst: PsstScreen,
  'family-nfts': FamilyNftsScreen,
  ivy: IvyScreen,
  eimi: EimiScreen,
  alma: AlmaScreen,
  lckdn: LckdnScreen,
  'lckdn-wire': LckdnWireScreen,
  luma: LumaScreen,
  timepage: TimepageScreen,
  'chatgpt-voice': ChatGPTVoiceScreen,
  'alyx-onboarding': AlyxOnboardingScreen,
  alyx: AlyxScreen,
  'family-tray': FamilyTrayScreen,
  spotify: SpotifyScreen,
  treeo: TreeoScreen,
  ssense: SsenseScreen,
  everyplace: EveryplaceScreen,
  places: PlacesScreen,
  kaeruchi: KaeruchiScreen,
  cosmos: CosmosScreen,
  'crouton-scaling': CroutonScalingScreen,
  'crouton-steps': CroutonStepsScreen,
  pinterest: PinterestScreen,
  rex: RexScreen,
  archiv: ArchivScreen,
  amy: AmyScreen,
  amie: AmieScreen,
  yapa: YapaScreen,
  goat: GoatScreen,
  kissaten: KissatenScreen,
  polymarket: PolymarketScreen,
  'granola-crunched': GranolaCrunchedScreen,
  'granola-frosty': GranolaFrostyScreen,
  shop: ShopScreen,
  structured: StructuredScreen,
  'shop-surprise': ShopSurpriseScreen,
  'corner-search': CornerSearchScreen,
  'corner-profile': CornerProfileScreen,
  airbnb: AirbnbScreen,
};
