import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';

import { Cover } from './cover';
import { PhotoView } from './photo-view';
import { RecipePage } from './recipe-page';
import { Cooking } from './steps/cooking';
import { TimerSheet } from './steps/sheets';
import { useSheets } from './steps/use-sheets';
import { useCountdown } from './steps/use-timer';
import { cr } from './theme';
import { useRecipe } from './use-recipe';

/**
 * One recipe, two demos: the page with its scaling and display controls, and
 * the step-by-step cooking mode that Start brings up over it. They share all
 * of their state, so steps cooked from a doubled recipe show doubled amounts.
 * The second starts with the cooking up, and closing it leads to the page.
 */
function Crouton({ steps = false }: { steps?: boolean }) {
  const recipe = useRecipe();
  const countdown = useCountdown();
  const [cooking, setCooking] = useState(steps);
  // A new number starts the steps from the top without tearing them down while they slide away.
  const [session, setSession] = useState(0);
  const [photo, setPhoto] = useState(false);
  const sheets = useSheets();
  const [seconds, setSeconds] = useState(0);
  const setUp = (to: number) => {
    setSeconds(to);
    sheets.show('timer');
  };

  /** Whatever covers the page takes the number pad down first, or it would stay up on top. */
  const leave = (then: () => void) => () => {
    Keyboard.dismiss();
    then();
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <RecipePage recipe={recipe} hint={!steps} onStart={leave(() => setCooking(true))} onPhoto={leave(() => setPhoto(true))} onTimer={leave(() => setUp(0))} />
      <Cover open={cooking} onHidden={() => setSession((s) => s + 1)}>
        <Cooking
          key={session}
          recipe={recipe}
          countdown={countdown}
          sheets={sheets}
          onClose={() => {
            sheets.hide();
            setCooking(false);
          }}
          onTimer={setUp}
        />
      </Cover>
      <PhotoView open={photo} onClose={() => setPhoto(false)} />
      <TimerSheet
        open={sheets.current === 'timer'}
        seconds={seconds}
        onClose={() => sheets.dismissed('timer')}
        onGone={sheets.gone}
        onStart={(s) => {
          countdown.start(s);
          sheets.hide();
        }}
      />
    </View>
  );
}

export function CroutonScalingScreen() {
  return <Crouton />;
}

export function CroutonStepsScreen() {
  return <Crouton steps />;
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: cr.bg } });
