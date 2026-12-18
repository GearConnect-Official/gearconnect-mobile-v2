import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { radius } from './radius';
import { borderWidth, sizing } from './sizing';
import { spacing } from './spacing';

/** Popup qui monte du bas de l'écran (modifier le profil, confirmer son mot de passe…). */
export const sheetStyles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.overlay,
  },
  card: {
    // Même fond que l'écran : le coin coupé du bouton principal se fond dedans.
    backgroundColor: colors.background,
    borderTopWidth: borderWidth.thin,
    borderTopColor: colors.border,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  handle: {
    alignSelf: 'center',
    width: sizing.handleWidth,
    height: sizing.handleHeight,
    borderRadius: radius.sm,
    backgroundColor: colors.borderStrong,
  },
  title: {
    textAlign: 'center',
  },
  centered: {
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  action: {
    flex: 1,
  },
});
