import * as WebBrowser from 'expo-web-browser';
import { Linking } from 'react-native';

import type { CreditLinkKind } from '@/data/credits';
import { project } from '@/data/project';
import { colors } from '@/theme';
import { count } from '@/utils/usage';

/** What each kind of link is called. */
export const linkNames: Record<CreditLinkKind, string> = {
  store: 'App Store',
  beta: 'TestFlight',
  site: 'Website',
  x: 'X',
  post: 'Original post',
};

async function browse(url: string) {
  try {
    await WebBrowser.openBrowserAsync(url, { controlsColor: colors.accent, toolbarColor: colors.background });
  } catch {
    // One is already open.
  }
}

/** A web page, over the app. */
export function openPage(url: string) {
  count('link opened', { link: url });
  return browse(url);
}

/** In the app it belongs to (the store, X, GitHub) if that is on the phone, otherwise in the browser. */
export async function openApp(url: string) {
  count('link opened', { link: url });
  try {
    await Linking.openURL(url);
  } catch {
    await browse(url);
  }
}

/** A new email. Without a mail app, the support page, which has the address too. */
export async function openMail(address: string) {
  try {
    await Linking.openURL(`mailto:${address}?subject=${encodeURIComponent(project.name)}`);
  } catch {
    await openPage(`${project.site}/support/`);
  }
}
