import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { radius } from './radius';
import { spacing } from './spacing';
import { textStyles } from './typography';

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
    ...textStyles.micro,
    color: colors.accent,
  },
  day: {
    ...textStyles.stat,
    color: colors.textPrimary,
  },
  month: {
    ...textStyles.micro,
    color: colors.textSecondary,
  },
});
