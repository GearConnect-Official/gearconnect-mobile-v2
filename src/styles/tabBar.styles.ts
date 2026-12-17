import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { spacing } from './spacing';
import { fonts } from './typography';

/** Bouton publier : rectangle à coins droits, coin bas-droit coupé en biais. */
export const publishShape = {
  width: 44,
  height: 32,
  cut: 8,
} as const;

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
    width: publishShape.width,
    height: publishShape.height,
    alignItems: 'center',
    justifyContent: 'center',
  },
  publishShape: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  publishPressed: {
    opacity: 0.75,
  },
});
