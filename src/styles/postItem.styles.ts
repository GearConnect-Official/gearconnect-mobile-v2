import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { spacing } from './spacing';
import { fonts, textStyles } from './typography';

const AVATAR_SIZE = 24;

export const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    backgroundColor: colors.surface2,
  },
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  username: {
    ...textStyles.label,
    color: colors.textSecondary,
  },
  media: {
    borderWidth: 1,
    borderColor: colors.accentPressed,
    overflow: 'hidden',
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  statFirst: {
    paddingLeft: 0,
  },
  statLast: {
    paddingRight: 0,
  },
  pushRight: {
    marginLeft: 'auto',
  },
  statLabel: {
    fontSize: 10,
    lineHeight: 12,
    fontFamily: fonts.BarlowCondensed.displaySemiBold,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  statValue: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: fonts.JetBrainsMono.monoMedium,
    fontVariant: ['tabular-nums'],
    color: colors.textPrimary,
  },
  statValueActive: {
    color: colors.accent,
  },
  time: {
    fontSize: 11,
    lineHeight: 14,
    fontFamily: fonts.JetBrainsMono.monoRegular,
    color: colors.textMuted,
    paddingHorizontal: spacing.sm,
  },
  divider: {
    width: 1,
    height: 12,
    backgroundColor: colors.border,
  },
  body: {
    ...textStyles.body,
    color: colors.textPrimary,
  },
});
