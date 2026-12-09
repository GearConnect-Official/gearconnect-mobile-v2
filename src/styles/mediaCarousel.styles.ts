import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { spacing } from './spacing';

export const styles = StyleSheet.create({
  slide: {
    aspectRatio: 1,
    backgroundColor: colors.surface1,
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
