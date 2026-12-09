import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { radius } from './radius';
import { spacing } from './spacing';
import { fonts, textStyles } from './typography';

export const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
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
  dateBlock: {
    width: 48,
    alignItems: 'center',
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
  },
  weekday: {
    ...textStyles.label,
    fontSize: 10,
    lineHeight: 12,
    color: colors.accent,
  },
  day: {
    fontSize: 22,
    lineHeight: 26,
    fontFamily: fonts.JetBrainsMono.monoMedium,
    color: colors.textPrimary,
  },
  month: {
    ...textStyles.label,
    fontSize: 10,
    lineHeight: 12,
    color: colors.textSecondary,
  },
  info: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    fontSize: 18,
    lineHeight: 20,
    fontFamily: fonts.BarlowCondensed.displayBold,
    textTransform: 'uppercase',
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
