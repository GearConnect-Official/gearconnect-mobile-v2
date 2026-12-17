import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { spacing } from './spacing';
import { fonts, textStyles } from './typography';

export const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  logoSmall: {
    width: 28,
    height: 28,
  },
  logoLarge: {
    width: 40,
    height: 40,
  },
  nameSmall: {
    fontSize: 16,
    fontFamily: fonts.BarlowCondensed.displayBold,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.textPrimary,
  },
  nameLarge: {
    ...textStyles.title,
    color: colors.textPrimary,
  },
  accent: {
    color: colors.accent,
  },
});
