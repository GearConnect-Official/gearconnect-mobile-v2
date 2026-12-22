import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { radius } from './radius';
import { borderWidth } from './sizing';
import { spacing } from './spacing';
import { textStyles } from './typography';

export const styles = StyleSheet.create({
  block: {
    width: 48,
    alignItems: 'center',
    paddingVertical: spacing.xs,
    borderWidth: borderWidth.thin,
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
