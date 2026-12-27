import {
    Easing,
    FadeInDown,
    LinearTransition,
    SlideInDown,
    SlideOutDown,
    ZoomIn,
  } from 'react-native-reanimated';
  
  // One place to tune how the app moves.
  // Bigger durations = slower. These use easing curves, so nothing overshoots or bounces.
  const easeOut = Easing.out(Easing.cubic);
  
  /** Bottom sheets: language menu and the correct / wrong panel. */
  export const sheetIn = () => SlideInDown.duration(260).easing(easeOut);
  export const sheetOut = () => SlideOutDown.duration(180);
  
  /** Text, cards and answer tiles sliding up into place, one after another. */
  export const riseIn = (index = 0) => FadeInDown.duration(220).delay(40 + index * 35).easing(easeOut);
  
  /** Boxes that pop in (tap-the-box challenges). */
  export const popIn = (index = 0) => ZoomIn.duration(200).delay(60 + index * 30).easing(easeOut);
  
  /** Lines moving between lists (put-in-order challenges). */
  export const smoothLayout = () => LinearTransition.duration(200).easing(easeOut);