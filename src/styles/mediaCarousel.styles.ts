import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { spacing } from './spacing';
import { fonts } from './typography';

const FILL = { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 } as const;

export const styles = StyleSheet.create({
  slide: {
    aspectRatio: 1,
    backgroundColor: colors.surface1,
  },
  fill: {
    ...FILL,
  },
  overlay: {
    ...FILL,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  errorTitle: {
    marginTop: spacing.xs,
    fontSize: 12,
    lineHeight: 16,
    fontFamily: fonts.BarlowCondensed.displaySemiBold,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  errorHint: {
    fontSize: 11,
    lineHeight: 14,
    fontFamily: fonts.Barlow.bodyRegular,
    color: colors.textMuted,
  },
  dots: {
    flexDirection: 'row',
    alignSelf: 'center',
    gap: 6,
    paddingVertical: spacing.sm,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.borderStrong,
  },
  dotActive: {
    backgroundColor: colors.accent,
  },
});
