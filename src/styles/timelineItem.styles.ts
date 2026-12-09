import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { spacing } from './spacing';
import { fonts } from './typography';

const MARKER_SIZE = 10;

export const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  rail: {
    width: 56,
    alignItems: 'center',
  },
  time: {
    fontSize: 11,
    lineHeight: 14,
    fontFamily: fonts.JetBrainsMono.monoRegular,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  marker: {
    width: MARKER_SIZE,
    height: MARKER_SIZE,
    borderWidth: 1.5,
    transform: [{ rotate: '45deg' }],
    marginVertical: spacing.xs,
  },
  line: {
    flex: 1,
    width: 1,
    backgroundColor: colors.border,
  },
  content: {
    flex: 1,
    paddingTop: spacing.lg,
    paddingRight: spacing.md,
    paddingBottom: spacing.lg,
  },
});
