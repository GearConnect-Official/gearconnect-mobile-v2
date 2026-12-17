import { StyleSheet } from 'react-native';
import { palette } from './colors';
import { spacing } from './spacing';
import { typography } from './typography';

export const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: palette.white,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  topUsername: {
    fontSize: 18,
    fontWeight: typography.title.fontWeight,
    color: palette.black,
  },
  topBarSpacer: {
    width: 18,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  message: {
    fontSize: typography.body.fontSize,
    color: palette.gray500,
  },
  retry: {
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  retryText: {
    fontWeight: typography.label.fontWeight,
    color: palette.primary,
  },
  // En-tête (ProfileHeader)
  header: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: palette.gray200,
  },
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.gray500,
  },
  identityText: {
    flex: 1,
    gap: spacing.xs,
  },
  usernameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  username: {
    fontSize: 20,
    fontWeight: typography.title.fontWeight,
    color: palette.black,
  },
  name: {
    fontSize: typography.body.fontSize,
    color: palette.gray500,
  },
  stats: {
    fontSize: typography.body.fontSize,
    color: palette.gray500,
  },
  statValue: {
    fontWeight: typography.label.fontWeight,
    color: palette.black,
  },
  description: {
    marginTop: spacing.md,
    fontSize: typography.body.fontSize,
    lineHeight: 20,
    color: palette.black,
  },
  editButton: {
    marginTop: spacing.md,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: palette.gray200,
  },
  editButtonText: {
    fontSize: typography.label.fontSize,
    fontWeight: typography.label.fontWeight,
    color: palette.black,
  },
  // Bouton « S'abonner » (UserProfileScreen) : mêmes dimensions que editButton, mais plein.
  // Une fois abonné, l'écran réutilise editButton (contour) pour « Abonné ».
  followButton: {
    marginTop: spacing.md,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: 8,
    backgroundColor: palette.primary,
  },
  followButtonText: {
    fontSize: typography.label.fontSize,
    fontWeight: typography.label.fontWeight,
    color: palette.white,
  },
  // Message sous le bouton quand s'abonner / se désabonner a échoué.
  followError: {
    marginTop: spacing.xs,
    fontSize: typography.label.fontSize,
    color: palette.error,
    textAlign: 'center',
  },
  // Onglets (ProfileScreen)
  tabs: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: palette.gray200,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: palette.black,
  },
});
