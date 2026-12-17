import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { radius } from './radius';
import { spacing } from './spacing';
import { textStyles } from './typography';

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
    ...textStyles.label,
    color: colors.textSecondary,
  },
  errorHint: {
    ...textStyles.caption,
    color: colors.textMuted,
  },
  dots: {
    flexDirection: 'row',
    alignSelf: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radius.full,
    backgroundColor: colors.borderStrong,
  },
  dotActive: {
    backgroundColor: colors.accent,
  },
});
