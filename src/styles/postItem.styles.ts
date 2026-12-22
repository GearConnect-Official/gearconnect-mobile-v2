import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { borderWidth } from './sizing';
import { spacing } from './spacing';
import { textStyles } from './typography';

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
    borderWidth: borderWidth.thin,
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
    ...textStyles.micro,
    color: colors.textSecondary,
  },
  statValue: {
    ...textStyles.mono,
    color: colors.textPrimary,
  },
  statValueActive: {
    color: colors.accent,
  },
  time: {
    ...textStyles.mono,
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
