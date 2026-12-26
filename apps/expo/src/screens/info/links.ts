import * as WebBrowser from 'expo-web-browser';
import { Linking } from 'react-native';

import type { CreditLinkKind } from '@/data/credits';
import { colors } from '@/theme';

/** What each kind of link is called. */
export const linkNames: Record<CreditLinkKind, string> = {
  store: 'App Store',
  beta: 'TestFlight',
  site: 'Website',
  x: 'X',
  post: 'Original post',
};

/** A web page, over the app. */
export async function openPage(url: string) {
  try {
    await WebBrowser.openBrowserAsync(url, { controlsColor: colors.accent, toolbarColor: colors.background });
  } catch {
    // One is already open.
  }
}

/** In the app it belongs to (the store, X, GitHub) if that is on the phone, otherwise in the browser. */
export async function openApp(url: string) {
  try {
    await Linking.openURL(url);
  } catch {
    await openPage(url);
  }
}
