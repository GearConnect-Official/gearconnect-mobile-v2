import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { borderWidth, opacity, sizing } from './sizing';
import { spacing } from './spacing';
import { textStyles } from './typography';

/** Largeur du trait rouge au-dessus de l'onglet actif. */
const INDICATOR_WIDTH = 28;

/** Bouton publier : rectangle à coins droits, coin bas-droit coupé en biais. */
export const publishShape = {
  width: sizing.touchTarget,
  height: sizing.compact,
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
    width: INDICATOR_WIDTH,
    height: borderWidth.medium,
    backgroundColor: colors.accent,
  },
  label: {
    ...textStyles.micro,
  },
  disabled: {
    opacity: opacity.disabled,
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
    opacity: opacity.pressed,
  },
});
