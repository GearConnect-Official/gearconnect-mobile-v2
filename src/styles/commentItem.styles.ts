import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { borderWidth } from './sizing';
import { spacing } from './spacing';

const AVATAR_SIZE = 28;

export const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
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
  body: {
    flex: 1,
    gap: spacing.xs,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  reply: {
    marginLeft: spacing.lg,
    borderLeftWidth: borderWidth.thin,
    borderLeftColor: colors.border,
  },
  highlighted: {
    backgroundColor: colors.surface1,
    borderLeftWidth: borderWidth.medium,
    borderLeftColor: colors.accent,
  },
});
