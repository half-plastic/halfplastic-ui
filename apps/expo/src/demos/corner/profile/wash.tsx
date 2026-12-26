import { StyleSheet, View } from 'react-native';

/** The pale wash behind both pages, which stays put while they come and go. */
export function Wash() {
  return <View style={styles.wash} pointerEvents="none" />;
}

const styles = StyleSheet.create({
  wash: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#ECE9ED',
    experimental_backgroundImage:
      'radial-gradient(225px 185px at 96% 190px, #D9E4D5 0%, rgba(218,228,214,0.9) 34%, rgba(222,230,219,0.5) 62%, rgba(228,232,227,0.14) 84%, rgba(236,233,237,0) 100%), linear-gradient(180deg, #FBF9FC 0px, #F5F3F6 60px, #EFEDF1 125px, #ECE9ED 175px, #ECE9ED 100%)',
  },
});
