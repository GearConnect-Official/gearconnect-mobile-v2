import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { radius } from './radius';
import { borderWidth } from './sizing';
import { spacing } from './spacing';

const DOT_SIZE = 10;

export const styles = StyleSheet.create({
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
  },
  overlay: {
    position: 'absolute',
    top: -spacing.xs,
    right: -spacing.xs,
    // Détache la pastille de l'icône qu'elle recouvre.
    borderWidth: borderWidth.thin,
    borderColor: colors.background,
  },
});
