import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { radius } from './radius';
import { borderWidth, sizing } from './sizing';
import { spacing } from './spacing';

/** Largeur du trait rouge sous l'onglet actif. */
const TAB_INDICATOR_WIDTH = 120;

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
    borderBottomWidth: borderWidth.thin,
    borderBottomColor: colors.border,
  },
  topBarSide: {
    width: sizing.touchTarget,
    height: sizing.touchTarget,
    justifyContent: 'center',
  },
  // À la taille de l'icône : la pastille se place sur son coin.
  settingsIcon: {
    alignSelf: 'flex-start',
  },
  topBarRight: {
    alignItems: 'flex-end',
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
    borderWidth: borderWidth.thin,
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
    borderLeftWidth: borderWidth.thin,
    borderLeftColor: colors.border,
  },
  statPressed: {
    backgroundColor: colors.surface2,
  },
  // Message sous le bouton Suivre quand s'abonner / se désabonner a échoué
  followError: {
    textAlign: 'center',
  },
  // Onglets (ProfileTabs)
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.background,
    borderTopWidth: borderWidth.thin,
    borderBottomWidth: borderWidth.thin,
    borderColor: colors.border,
  },
  tab: {
    flex: 1,
    height: sizing.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  tabIndicator: {
    position: 'absolute',
    bottom: -borderWidth.thin,
    width: TAB_INDICATOR_WIDTH,
    height: borderWidth.medium,
    backgroundColor: colors.accent,
  },
});
