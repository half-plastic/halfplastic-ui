import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { Pressable } from '@/components/pressable';
import { Popup } from './popup';
import { font, t } from './theme';
import { Pill } from './ui';

function TextButton({
  label,
  onPress,
  color = t.white,
  size = 17,
  height = 48,
}: {
  label: string;
  onPress: () => void;
  color?: string;
  size?: number;
  height?: number;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.textButton, { height }]}>
      {({ pressed }) => (
        <Text style={[styles.textButtonLabel, { color, fontSize: size, opacity: pressed ? 0.5 : 1 }]}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

/** Tapped "send code": double-check the address before anything goes out. */
export function ConfirmEmailDialog({
  visible,
  email,
  onSend,
  onCancel,
}: {
  visible: boolean;
  email: string;
  onSend: () => void;
  onCancel: () => void;
}) {
  return (
    <Popup visible={visible} onDismiss={onCancel} fromY={-110}>
      <Text style={styles.title}>{'make sure your email\nis correct:'}</Text>
      <Text style={styles.email} numberOfLines={1}>
        {email.trim()}
      </Text>
      <Pill label="send" height={39} fontSize={16} onPress={onSend} style={styles.action} />
      <TextButton label="cancel" onPress={onCancel} />
    </Popup>
  );
}

/** "can't find the mail?": tips, plus a resend that unlocks after a countdown. */
export function CantFindDialog({
  visible,
  secondsLeft,
  onResend,
  onCancel,
}: {
  visible: boolean;
  secondsLeft: number;
  onResend: () => void;
  onCancel: () => void;
}) {
  const locked = secondsLeft > 0;
  return (
    <Popup visible={visible} onDismiss={onCancel} fromY={30} fromScale={0.4}>
      <Text style={styles.title}>the code may take a few moments to arrive in your mailbox</Text>
      <Text style={styles.tips}>
        {'• check your spam folder\n• check your inbox is not full\n• check you put the right email'}
      </Text>
      <Pressable disabled={locked} onPress={onResend} style={styles.action}>
        {({ pressed }) => (
          <View style={[styles.resend, { opacity: pressed ? 0.75 : 1 }]}>
            <Text style={[styles.resendLabel, locked && styles.resendLocked]}>resend code</Text>
            {locked ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{secondsLeft}</Text>
              </View>
            ) : null}
          </View>
        )}
      </Pressable>
      <TextButton label="cancel" onPress={onCancel} />
    </Popup>
  );
}

/** The ? in the header: a floating card that pops up from the bottom. */
export function FeedbackSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  return (
    <Popup visible={visible} onDismiss={onClose} placement="bottom" fromY={70} fromScale={0.86}>
      <Text style={styles.sheetTitle}>send feedback</Text>
      <Text style={styles.sheetSubtitle}>let’s improve the app together!</Text>
      <View style={styles.sheetRows}>
        <TextButton label="email us" onPress={onClose} color="#DADADA" size={21} height={66} />
        <TextButton label="DM us on insta" onPress={onClose} color="#DADADA" size={21} height={66} />
        <TextButton label="close" onPress={onClose} color="#9A9A9A" size={21} height={72} />
      </View>
    </Popup>
  );
}

function DarkPill({ label, onPress, outline }: { label: string; onPress: () => void; outline?: boolean }) {
  return (
    <Pressable onPress={onPress} style={styles.darkPillHit}>
      {({ pressed }) => (
        <View style={[styles.darkPill, outline && styles.darkPillOutline, { opacity: pressed ? 0.6 : 1 }]}>
          <Text style={[styles.darkPillText, outline && styles.darkPillTextOutline]}>{label}</Text>
        </View>
      )}
    </Pressable>
  );
}

/** "danger zone": a sheet docked to the bottom with the ways out. */
export function DangerSheet({
  visible,
  onClose,
  onSilent,
  onBug,
  onLogOut,
  onDelete,
}: {
  visible: boolean;
  onClose: () => void;
  onSilent: () => void;
  onBug: () => void;
  onLogOut: () => void;
  onDelete: () => void;
}) {
  return (
    <Popup visible={visible} onDismiss={onClose} placement="attached" fromY={420} fromScale={1}>
      {/* Only the sheet's emblem, but an X in a circle gets tapped, so it ticks. */}
      <Pressable style={styles.dangerIcon} accessible={false}>
        <Ionicons name="close" size={30} color="#fff" />
      </Pressable>
      <Text style={styles.dangerTitle}>what do you want to do?</Text>
      <View style={styles.dangerActions}>
        <DarkPill label="go on silent mode" onPress={onSilent} />
        <DarkPill label="I have a bug" onPress={onBug} />
        <DarkPill label="log out" onPress={onLogOut} />
        <DarkPill label="delete account" onPress={onDelete} outline />
      </View>
      <TextButton label="close" onPress={onClose} color="#8A8A8A" height={60} />
    </Popup>
  );
}

export function DeleteAccountDialog({
  visible,
  onDelete,
  onCancel,
}: {
  visible: boolean;
  onDelete: () => void;
  onCancel: () => void;
}) {
  return (
    <Popup visible={visible} onDismiss={onCancel} fromY={60}>
      <Text style={styles.title}>delete account</Text>
      <Text style={styles.tips}>
        you’re requesting to delete your account. you won’t be visible on ten ten. you can stop the
        deletion process by logging back in the next 30 days.
      </Text>
      <Pressable onPress={onDelete} style={styles.action}>
        {({ pressed }) => (
          <View style={[styles.redPill, { opacity: pressed ? 0.75 : 1 }]}>
            <Text style={styles.redPillText}>delete account</Text>
          </View>
        )}
      </Pressable>
      <TextButton label="cancel" onPress={onCancel} />
    </Popup>
  );
}

const styles = StyleSheet.create({
  dangerIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#5856D6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerTitle: {
    marginTop: 14,
    color: t.white,
    fontFamily: font.bold,
    fontSize: 21,
  },
  dangerActions: {
    marginTop: 22,
    alignSelf: 'stretch',
    gap: 10,
  },
  darkPillHit: {
    alignSelf: 'stretch',
  },
  darkPill: {
    height: 50,
    borderRadius: 999,
    backgroundColor: '#2A2A2A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  darkPillOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#3E3E3E',
  },
  darkPillText: {
    color: t.white,
    fontFamily: font.semibold,
    fontSize: 16,
  },
  darkPillTextOutline: {
    color: '#8E8E8E',
  },
  redPill: {
    height: 39,
    borderRadius: 999,
    backgroundColor: t.red,
    alignItems: 'center',
    justifyContent: 'center',
  },
  redPillText: {
    color: t.white,
    fontFamily: font.semibold,
    fontSize: 16,
  },
  title: {
    color: t.white,
    fontFamily: font.bold,
    fontSize: 19,
    lineHeight: 24,
    textAlign: 'center',
  },
  email: {
    marginTop: 10,
    color: t.cardText,
    fontFamily: font.regular,
    fontSize: 15,
  },
  tips: {
    marginTop: 10,
    color: t.cardText,
    fontFamily: font.regular,
    fontSize: 15,
    lineHeight: 18,
    textAlign: 'center',
  },
  action: {
    alignSelf: 'stretch',
    marginTop: 20,
  },
  textButton: {
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textButtonLabel: {
    fontFamily: font.medium,
  },
  resend: {
    height: 41,
    borderRadius: 999,
    backgroundColor: t.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  resendLabel: {
    color: '#000',
    fontFamily: font.medium,
    fontSize: 17,
  },
  resendLocked: {
    color: '#9C9C9C',
  },
  badge: {
    minWidth: 28,
    height: 21,
    paddingHorizontal: 5,
    borderRadius: 6,
    backgroundColor: '#5B5B5B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: t.white,
    fontFamily: font.semibold,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  sheetTitle: {
    color: t.white,
    fontFamily: font.bold,
    fontSize: 22,
  },
  sheetSubtitle: {
    marginTop: 10,
    color: '#6E6E6E',
    fontFamily: font.medium,
    fontSize: 15,
  },
  sheetRows: {
    alignSelf: 'stretch',
    marginTop: 28,
  },
});
