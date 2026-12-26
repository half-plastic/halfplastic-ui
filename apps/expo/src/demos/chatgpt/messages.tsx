import * as Clipboard from 'expo-clipboard';
import { useEffect, useState } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import * as Haptics from '@/utils/haptics';

import { plainText, type Block } from './responses';
import { gpt } from './theme';
import { WORD_FADE, type Turn } from './use-chat';

export const BUBBLE_PAD_X = 16;
export const BUBBLE_PAD_Y = 11.5;

/* ───────────────────────── user ───────────────────────── */

export function UserBubble({ text, hidden }: { text: string; hidden?: boolean }) {
  return (
    <View style={[styles.userRow, hidden && styles.hidden]}>
      <View style={styles.bubble}>
        <Text style={styles.userText}>{text}</Text>
      </View>
    </View>
  );
}

/* ─────────────────────── assistant ─────────────────────── */

type AssistantProps = { turn: Turn; now: number };

export function AssistantMessage({ turn, now }: AssistantProps) {
  const { status, effort } = turn;
  const ended = status === 'done' || status === 'stopped';

  return (
    <View style={styles.assistant}>
      {status === 'waiting' && effort === 'Instant' && <PulseDot />}
      {status === 'thinking' && <ThinkingShimmer />}
      {(status === 'streaming' || ended) && effort === 'High' && turn.thoughtFor != null && (
        <Animated.View entering={FadeIn.duration(250)}>
          <Pressable
            hitSlop={8}
            style={styles.thoughtRow}
            accessibilityRole="button"
            accessibilityLabel={`Thought for ${turn.thoughtFor} seconds`}>
            <Text style={styles.thought}>Thought for {turn.thoughtFor}s</Text>
            <Icon sf="chevron.right" ion="chevron-forward" size={11} color={gpt.secondary} weight="semibold" />
          </Pressable>
        </Animated.View>
      )}
      {turn.shown > 0 && <StreamedBlocks turn={turn} now={now} />}
      {status === 'stopped' && turn.shown === 0 && (
        <Text style={styles.stoppedNote}>You stopped this response</Text>
      )}
      {ended && <ActionRow text={plainText(turn.reply)} />}
    </View>
  );
}

/**
 * The reply so far. Words that have just arrived are drawn translucent and
 * brighten over WORD_FADE ms, so the text seems to condense in rather than
 * pop — the trailing edge is a soft grey ramp, like the real app.
 */
function StreamedBlocks({ turn, now }: AssistantProps) {
  const groups: { block: Block; words: { word: string; at: number }[] }[] = [];
  for (let i = 0; i < turn.shown; i++) {
    const t = turn.tokens[i];
    const g = groups[groups.length - 1];
    if (!g || turn.reply[t.block] !== g.block) {
      groups.push({ block: turn.reply[t.block], words: [] });
    }
    groups[groups.length - 1].words.push({ word: t.word, at: turn.revealedAt[i] });
  }

  return (
    <View>
      {groups.map(({ block, words }, i) => {
        const body = <Words words={words} now={now} />;
        const first = i === 0;
        if (block.kind === 'heading') {
          return (
            <Text key={i} style={[styles.heading, first && styles.first]}>
              {body}
            </Text>
          );
        }
        if (block.kind === 'bullet') {
          const prevBullet = i > 0 && groups[i - 1].block.kind === 'bullet';
          return (
            <View key={i} style={[styles.bulletRow, prevBullet ? styles.bulletTight : first && styles.first]}>
              <Text style={styles.body}>•</Text>
              <Text style={[styles.body, styles.bulletText]}>{body}</Text>
            </View>
          );
        }
        return (
          <Text key={i} style={[styles.body, styles.paragraph, first && styles.first]}>
            {body}
          </Text>
        );
      })}
    </View>
  );
}

function Words({ words, now }: { words: { word: string; at: number }[]; now: number }) {
  // Everything older than the fade is one plain run; only the fresh tail is split.
  let settled = words.length;
  while (settled > 0 && now - words[settled - 1].at < WORD_FADE) settled--;
  const head = words
    .slice(0, settled)
    .map((w) => w.word)
    .join('');
  return (
    <>
      {head}
      {words.slice(settled).map((w, i) => {
        const a = Math.max(0, Math.min(1, (now - w.at) / WORD_FADE));
        return (
          <Text key={settled + i} style={{ color: `rgba(255,255,255,${0.18 + 0.82 * a})` }}>
            {w.word}
          </Text>
        );
      })}
    </>
  );
}

/* ─────────────────────── thinking ─────────────────────── */

const THINKING = 'Thinking'.split('');

/** "Thinking" in grey with a brighter band sweeping left → right. */
export function ThinkingShimmer() {
  const sweep = useSharedValue(0);
  useEffect(() => {
    sweep.set(withRepeat(withTiming(1, { duration: 1500, easing: Easing.linear }), -1, false));
  }, [sweep]);
  return (
    <Animated.View entering={FadeIn.duration(220)} style={styles.thinkingRow}>
      {THINKING.map((ch, i) => (
        <ShimmerLetter key={i} ch={ch} at={i / (THINKING.length - 1)} sweep={sweep} />
      ))}
    </Animated.View>
  );
}

function ShimmerLetter({ ch, at, sweep }: { ch: string; at: number; sweep: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    // The band travels from before the first letter to past the last.
    const centre = -0.4 + sweep.get() * 1.8;
    const d = (at - centre) / 0.28;
    const glow = Math.exp(-d * d);
    return { color: interpolateColor(glow, [0, 1], [gpt.thinking, gpt.thinkingHighlight]) };
  });
  return <Animated.Text style={[styles.thinking, style]}>{ch}</Animated.Text>;
}

/** Instant mode's "waiting for the first token" dot. */
function PulseDot() {
  const s = useSharedValue(1);
  useEffect(() => {
    s.set(
      withRepeat(
        withSequence(withTiming(0.72, { duration: 520 }), withTiming(1, { duration: 520 })),
        -1,
        false,
      ),
    );
  }, [s]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: s.get() }] }));
  return <Animated.View entering={FadeIn.duration(160)} style={[styles.pulse, style]} />;
}

/* ─────────────────────── actions ─────────────────────── */

function ActionRow({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const appear = useSharedValue(0);
  useEffect(() => {
    appear.set(withDelay(420, withTiming(1, { duration: 260 })));
  }, [appear]);
  const style = useAnimatedStyle(() => ({ opacity: appear.get() }));

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(id);
  }, [copied]);

  const copy = async () => {
    await Clipboard.setStringAsync(text);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopied(true);
  };

  return (
    <Animated.View style={[styles.actions, style]}>
      {/* Its own haptic plays once the text is on the clipboard. */}
      <ActionButton label="Copy" onPress={copy} haptic={false}>
        <Icon
          sf={copied ? 'checkmark' : 'square.on.square'}
          ion={copied ? 'checkmark' : 'copy-outline'}
          size={17}
          color={gpt.action}
        />
      </ActionButton>
      <ActionButton label="Read aloud" onPress={() => Haptics.selectionAsync()}>
        <Icon sf="speaker.wave.2" ion="volume-medium-outline" size={17} color={gpt.action} />
      </ActionButton>
      <ActionButton label="Share" onPress={() => Share.share({ message: text })}>
        <Icon sf="square.and.arrow.up" ion="share-outline" size={17} color={gpt.action} />
      </ActionButton>
      <ActionButton label="More" onPress={() => Haptics.selectionAsync()}>
        <Icon sf="ellipsis" ion="ellipsis-horizontal" size={17} color={gpt.action} />
      </ActionButton>
    </Animated.View>
  );
}

function ActionButton({
  label,
  onPress,
  haptic,
  children,
}: {
  label: string;
  onPress: () => void;
  haptic?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      haptic={haptic}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [styles.actionButton, pressed && styles.actionPressed]}>
      {children}
    </Pressable>
  );
}

/* ─────────────────────── styles ─────────────────────── */

const styles = StyleSheet.create({
  hidden: { opacity: 0 },
  userRow: {
    alignItems: 'flex-end',
  },
  bubble: {
    maxWidth: '78%',
    backgroundColor: gpt.userBubble,
    borderRadius: 22.5,
    borderCurve: 'continuous',
    paddingHorizontal: BUBBLE_PAD_X,
    paddingVertical: BUBBLE_PAD_Y,
  },
  userText: {
    color: gpt.userText,
    fontSize: 17,
    lineHeight: 22,
  },
  assistant: {
    marginTop: 32,
    minHeight: 30,
  },
  first: { marginTop: 0 },
  body: {
    color: gpt.text,
    fontSize: 17,
    lineHeight: 25,
  },
  paragraph: { marginTop: 14 },
  heading: {
    marginTop: 22,
    color: gpt.text,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '600',
  },
  bulletRow: {
    marginTop: 12,
    flexDirection: 'row',
    gap: 10,
    paddingLeft: 4,
  },
  bulletTight: { marginTop: 6 },
  bulletText: { flex: 1 },
  thinkingRow: {
    flexDirection: 'row',
    height: 25,
    alignItems: 'center',
  },
  thinking: {
    fontSize: 17,
  },
  thoughtRow: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 12,
  },
  thought: {
    color: gpt.secondary,
    fontSize: 15,
  },
  stoppedNote: {
    color: gpt.secondary,
    fontSize: 15,
  },
  pulse: {
    width: 13,
    height: 13,
    borderRadius: 6.5,
    backgroundColor: gpt.text,
    marginTop: 6,
  },
  actions: {
    flexDirection: 'row',
    marginTop: 12,
    marginLeft: -6,
  },
  actionButton: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionPressed: { opacity: 0.5 },
});
