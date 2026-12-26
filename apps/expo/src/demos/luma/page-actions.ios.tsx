import { Host, RNHostView, ZStack } from '@expo/ui/swift-ui';
import {
  accessibilityAddTraits,
  accessibilityLabel,
  animation,
  Animation,
  contentShape,
  frame,
  glassEffect,
  onTapGesture,
  opacity,
  shapes,
} from '@expo/ui/swift-ui/modifiers';
import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';

import { withTap } from '@/utils/haptics';
import { HAS_GLASS } from './bits';
import { FlatPageActions } from './page-actions.flat';
import { ACTION, ACTIONS_WIDE, STRETCH, TICKET_IN, type PageActionsProps } from './page-actions.types';
import { ShareIcon, TicketIcon } from './page-icons';

/**
 * The page's trailing glass. At the top it is a circle holding Share. As the
 * Register button goes under the bar the glass stretches leftward and a
 * ticket rides in on its leading edge, so registering is never more than a
 * tap off. Share does not move. The resize is SwiftUI's own animation: the
 * liquid edge stretches the way the system's does, which a width animated
 * from JS can't.
 */
export function PageActions({ expanded, shown, ticket, onPass, onShare }: PageActionsProps) {
  if (!HAS_GLASS) {
    return <FlatPageActions expanded={expanded} shown={shown} ticket={ticket} onPass={onPass} onShare={onShare} />;
  }

  const width = expanded ? ACTIONS_WIDE : ACTION;
  const fade = expanded ? Animation.easeInOut({ duration: TICKET_IN.duration }).delay(TICKET_IN.delay) : Animation.linear({ duration: 0.01 });

  return (
    <View style={styles.box}>
      <Host style={StyleSheet.absoluteFill}>
        <ZStack
          alignment="trailing"
          modifiers={[
            frame({ width: ACTIONS_WIDE, height: ACTION, alignment: 'trailing' }),
            opacity(shown ? 1 : 0),
            animation(Animation.easeOut({ duration: shown ? 0.22 : 0.12 }), shown),
          ]}>
          <ZStack
            alignment="trailing"
            modifiers={[
              frame({ width, height: ACTION, alignment: 'trailing' }),
              glassEffect({ glass: { variant: 'regular', interactive: true }, shape: 'capsule' }),
              animation(Animation.spring(STRETCH), expanded),
            ]}>
            {/* As wide as the glass and holding its icon at the leading end, so the ticket travels with that edge. */}
            <ZStack
              alignment="leading"
              modifiers={[frame({ width, height: ACTION, alignment: 'leading' }), opacity(expanded ? 1 : 0), animation(fade, expanded)]}>
              <Action label={ticket ? 'My ticket' : 'Register'} onPress={onPass}>
                <TicketIcon held={ticket} />
              </Action>
            </ZStack>
            <Action label="Share" onPress={onShare}>
              <ShareIcon />
            </Action>
          </ZStack>
        </ZStack>
      </Host>
    </View>
  );
}

function Action({ label, onPress, children }: { label: string; onPress: () => void; children: ReactElement }) {
  return (
    <ZStack
      modifiers={[
        frame({ width: ACTION, height: ACTION }),
        contentShape(shapes.rectangle()),
        onTapGesture(withTap(onPress)),
        accessibilityLabel(label),
        accessibilityAddTraits(['isButton']),
      ]}>
      <RNHostView matchContents>
        <View pointerEvents="none" style={styles.icon}>
          {children}
        </View>
      </RNHostView>
    </ZStack>
  );
}

const styles = StyleSheet.create({
  box: { width: ACTIONS_WIDE, height: ACTION },
  icon: { width: 24, height: 24 },
});
