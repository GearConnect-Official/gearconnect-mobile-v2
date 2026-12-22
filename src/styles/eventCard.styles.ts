import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { radius } from './radius';
import { borderWidth } from './sizing';
import { spacing } from './spacing';
import { textStyles } from './typography';

export const styles = StyleSheet.create({
  card: {
    borderWidth: borderWidth.thin,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface1,
    overflow: 'hidden',
  },
  body: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
  },
  info: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    ...textStyles.titleSmall,
    color: colors.textPrimary,
  },
  meta: {
    ...textStyles.caption,
    color: colors.textSecondary,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.accent,
  },
  ctaPressed: {
    backgroundColor: colors.accentPressed,
  },
  ctaText: {
    ...textStyles.label,
    color: colors.onAccent,
  },
});
