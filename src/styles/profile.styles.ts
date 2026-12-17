import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { radius } from './radius';
import { spacing } from './spacing';
import { fonts } from './typography';

/** Avatar biseauté : carré, coin bas-droit coupé (comme le bouton publier de la tab bar). */
export const avatarShape = {
  size: 76,
  cut: 17,
  border: 2,
} as const;

export const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  retry: {
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  // Barre du haut d'un autre profil : retour, pseudo centré
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    height: spacing.header,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  topBarSide: {
    width: 44,
    height: 44,
    justifyContent: 'center',
  },
  // En-tête (ProfileHeader)
  header: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  identityText: {
    flex: 1,
  },
  usernameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  username: {
    flexShrink: 1,
  },
  // Avatar (ProfileAvatar)
  avatar: {
    width: avatarShape.size,
    height: avatarShape.size,
  },
  avatarInner: {
    position: 'absolute',
    top: avatarShape.border,
    left: avatarShape.border,
    right: avatarShape.border,
    bottom: avatarShape.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface2,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarCut: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 0,
    height: 0,
    borderLeftWidth: avatarShape.cut,
    borderBottomWidth: avatarShape.cut,
    borderLeftColor: 'transparent',
    borderBottomColor: colors.background,
  },
  avatarFrame: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  // Compteurs (StatsBar)
  stats: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface1,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  statDivider: {
    borderLeftWidth: 1,
    borderLeftColor: colors.border,
  },
  statValue: {
    fontSize: 16,
    lineHeight: 20,
    fontFamily: fonts.JetBrainsMono.monoMedium,
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 1,
  },
  // Message sous le bouton Suivre quand s'abonner / se désabonner a échoué
  followError: {
    textAlign: 'center',
  },
  // Onglets (ProfileTabs)
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  tab: {
    flex: 1,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  tabIndicator: {
    position: 'absolute',
    bottom: -1,
    width: 120,
    height: 2,
    backgroundColor: colors.accent,
  },
});
