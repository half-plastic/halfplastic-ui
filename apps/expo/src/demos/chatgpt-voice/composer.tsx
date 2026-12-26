import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import Animated, { useAnimatedStyle, ZoomIn, ZoomOut, type SharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import * as Haptics from '@/utils/haptics';
import { gv, metrics } from './theme';

type Props = {
  top: SharedValue<number>;
  height: number;
  voice: boolean;
  onSend: (text: string) => void;
  onVoice: (on: boolean) => void;
};

/** The row at the bottom, riding on the keyboard. */
export function Composer({ top, height, voice, onSend, onVoice }: Props) {
  const [text, setText] = useState('');
  const [muted, setMuted] = useState(false);
  const typing = text.trim().length > 0;
  const main = typing ? 'send' : voice ? 'end' : 'start';

  const style = useAnimatedStyle(() => ({ transform: [{ translateY: top.get() }] }));

  const press = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (typing) {
      onSend(text.trim());
      setText('');
    } else onVoice(!voice);
  };

  return (
    <Animated.View style={[styles.root, { height }, style]} pointerEvents="box-none">
      <LinearGradient colors={['rgba(255,255,255,0)', gv.bg]} style={styles.fade} pointerEvents="none" />
      <View style={styles.backing} pointerEvents="none" />
      <View style={styles.row}>
        <PressableScale scale={0.92} style={styles.round} accessibilityRole="button" accessibilityLabel="Attach">
          <Icon sf="plus" ion="add" size={18} color={gv.icon} weight="medium" />
        </PressableScale>
        <View style={styles.field}>
          <TextInput
            value={text}
            onChangeText={setText}
            onSubmitEditing={() => typing && press()}
            submitBehavior="submit"
            returnKeyType="send"
            placeholder="Ask anything"
            placeholderTextColor={gv.placeholder}
            selectionColor={gv.caret}
            keyboardAppearance="light"
            style={styles.input}
          />
        </View>
        <PressableScale
          scale={0.92}
          style={styles.round}
          onPress={() => {
            Haptics.selectionAsync();
            setMuted(!muted);
          }}
          accessibilityRole="button"
          accessibilityLabel={muted ? 'Unmute' : 'Mute'}>
          <Icon
            sf={muted ? 'mic.slash.fill' : 'mic.fill'}
            ion={muted ? 'mic-off' : 'mic'}
            size={20}
            color={muted ? '#E5484D' : gv.icon}
            weight="medium"
          />
        </PressableScale>
        <PressableScale
          scale={0.92}
          onPress={press}
          style={[styles.round, styles.black]}
          accessibilityRole="button"
          accessibilityLabel={main === 'send' ? 'Send' : main === 'end' ? 'End voice' : 'Start voice'}>
          <Animated.View key={main} entering={ZoomIn.duration(180)} exiting={ZoomOut.duration(120)} style={styles.glyph}>
            {main === 'start' ? (
              <Svg width={18} height={18} viewBox="0 0 16 16">
                <Path d="M1.7 6V10M5.9 1.3V14.7M10.1 3.9V12.1M14.3 6V10" stroke="#fff" strokeWidth={2.1} strokeLinecap="round" />
              </Svg>
            ) : (
              <Icon sf={main === 'send' ? 'arrow.up' : 'xmark'} ion={main === 'send' ? 'arrow-up' : 'close'} size={17} color="#fff" weight="semibold" />
            )}
          </Animated.View>
        </PressableScale>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { position: 'absolute', left: 0, right: 0, top: 0 },
  fade: { position: 'absolute', left: 0, right: 0, top: -22, height: 26 },
  backing: { ...StyleSheet.absoluteFill, top: 4, backgroundColor: gv.bg },
  row: { height: metrics.field, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 11.5 },
  round: {
    width: metrics.button,
    height: metrics.button,
    borderRadius: metrics.button / 2,
    backgroundColor: gv.fill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  black: { backgroundColor: gv.black },
  glyph: { position: 'absolute' },
  field: { flex: 1, height: metrics.field, borderRadius: metrics.field / 2, borderCurve: 'continuous', backgroundColor: gv.fill },
  input: { flex: 1, paddingHorizontal: 17, color: gv.text, fontSize: 17, letterSpacing: -0.2 },
});
