import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { radius } from './radius';
import { borderWidth } from './sizing';
import { spacing } from './spacing';

const THUMB_SIZE = 72;

export const styles = StyleSheet.create({
  wrapper: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: radius.md,
    borderWidth: borderWidth.thin,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.surface2,
  },
  remove: {
    position: 'absolute',
    top: spacing.xxs,
    right: spacing.xxs,
    borderRadius: radius.full,
    backgroundColor: colors.overlay,
    padding: spacing.xxs,
  },
});
