import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { radius } from './radius';
import { opacity, sizing } from './sizing';

// Même hauteur qu'un champ Input, pour s'aligner à côté.
const ICON_BUTTON_SIZE = sizing.touchTarget;

export const styles = StyleSheet.create({
  button: {
    width: ICON_BUTTON_SIZE,
    height: ICON_BUTTON_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface1,
  },
  pressed: {
    borderColor: colors.borderStrong,
  },
  highlighted: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  disabled: {
    opacity: opacity.disabled,
  },
});
