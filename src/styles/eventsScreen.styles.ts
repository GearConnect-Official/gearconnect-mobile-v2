import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { CONTROL_SIZE } from './map.styles';
import { radius } from './radius';
import { spacing } from './spacing';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  toggle: {
    marginTop: spacing.header,
    flexDirection: 'row',
    margin: spacing.md,
    padding: spacing.xs,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface1,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    alignItems: 'center',
  },
  toggleBtnActive: {
    backgroundColor: colors.surface2,
    borderBottomWidth: 2,
    borderBottomColor: colors.accent,
  },
  // Même taille et mêmes coins que « Me recentrer », en rouge, posé juste au-dessus.
  fab: {
    position: 'absolute',
    bottom: spacing.md + CONTROL_SIZE + spacing.sm,
    right: spacing.md,
    width: CONTROL_SIZE,
    height: CONTROL_SIZE,
    borderRadius: radius.md,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabPressed: {
    backgroundColor: colors.accentPressed,
  },
});
