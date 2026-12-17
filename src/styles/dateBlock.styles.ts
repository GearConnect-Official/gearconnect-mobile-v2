import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { radius } from './radius';
import { spacing } from './spacing';
import { fonts, textStyles } from './typography';

const smallLabel = {
  ...textStyles.label,
  fontSize: 10,
  lineHeight: 12,
};

export const styles = StyleSheet.create({
  block: {
    width: 48,
    alignItems: 'center',
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
  },
  weekday: {
    ...smallLabel,
    color: colors.accent,
  },
  day: {
    fontSize: 22,
    lineHeight: 26,
    fontFamily: fonts.JetBrainsMono.monoMedium,
    color: colors.textPrimary,
  },
  month: {
    ...smallLabel,
    color: colors.textSecondary,
  },
});
