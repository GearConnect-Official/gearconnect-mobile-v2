import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { spacing } from './spacing';
import { fonts } from './typography';

export const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    height: spacing.header,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  logo: {
    width: 28,
    height: 28,
  },
  brandText: {
    fontSize: 16,
    fontFamily: fonts.BarlowCondensed.displayBold,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.textPrimary,
  },
  brandAccent: {
    color: colors.accent,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  badge: {
    position: 'absolute',
    top: -spacing.xs,
    right: -spacing.sm,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 3,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  badgeText: {
    fontSize: 10,
    fontFamily: fonts.JetBrainsMono.monoMedium,
    color: colors.onAccent,
  },
});
