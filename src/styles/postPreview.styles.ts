import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { spacing } from './spacing';
import { textStyles } from './typography';

// Mêmes proportions que la carte du feed (postItem.styles).
const AVATAR_SIZE = 24;

export const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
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
  username: {
    ...textStyles.label,
    color: colors.textSecondary,
  },
  media: {
    borderWidth: 1,
    borderColor: colors.accentPressed,
    overflow: 'hidden',
  },
  body: {
    ...textStyles.body,
    color: colors.textPrimary,
  },
});
