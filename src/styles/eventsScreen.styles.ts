import { StyleSheet } from 'react-native';
import { colors, palette } from './colors';
import { CONTROL_SIZE } from './map.styles';
import { radius } from './sizes';
import { spacing } from './spacing';
import { typography } from './typography';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  toggle: {
    marginTop: spacing.header,
    flexDirection: 'row',
    backgroundColor: palette.gray200,
    margin: spacing.md,
    borderRadius: 8,
    padding: spacing.xs,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: 6,
    alignItems: 'center',
  },
  toggleBtnActive: {
    backgroundColor: palette.white,
  },
  toggleText: {
    fontSize: typography.label.fontSize,
    fontWeight: typography.label.fontWeight,
    color: palette.gray500,
  },
  toggleTextActive: {
    color: palette.gray900,
  },
  // Même taille et mêmes coins que « Me recentrer », en rouge, posé juste au-dessus.
  fab: {
    position: 'absolute',
    bottom: spacing.md + CONTROL_SIZE + spacing.sm,
    right: spacing.md,
    width: CONTROL_SIZE,
    height: CONTROL_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.primary,
    borderRadius: radius.md,
  },
});
