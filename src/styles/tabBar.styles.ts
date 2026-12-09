import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { radius } from './radius';
import { spacing } from './spacing';
import { fonts } from './typography';

export const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface1,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },
  indicator: {
    position: 'absolute',
    top: -spacing.sm,
    width: 28,
    height: 2,
    backgroundColor: colors.accent,
  },
  label: {
    fontSize: 10,
    lineHeight: 12,
    fontFamily: fonts.BarlowCondensed.displaySemiBold,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  disabled: {
    opacity: 0.4,
  },
  publish: {
    width: 48,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.accent,
  },
  publishPressed: {
    backgroundColor: colors.accentPressed,
  },
});
