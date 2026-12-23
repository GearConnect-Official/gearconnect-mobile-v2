import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { sizing } from './sizing';
import { spacing } from './spacing';
import { fonts, textStyles } from './typography';

export const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  action: {
    width: sizing.touchTarget,
    height: sizing.touchTarget,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -spacing.xs,
    right: -spacing.sm,
    minWidth: 16,
    height: 16,
    paddingHorizontal: spacing.xxs,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  badgeText: {
    ...textStyles.micro,
    fontFamily: fonts.JetBrainsMono.monoMedium,
    color: colors.onAccent,
  },
});
