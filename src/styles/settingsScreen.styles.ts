import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { spacing } from './spacing';

/** Hauteur mini d'une ligne de réglage. */
const ROW_HEIGHT = 52;

export const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  section: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    minHeight: ROW_HEIGHT,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowPressed: {
    backgroundColor: colors.surface1,
  },
  rowLabel: {
    flex: 1,
  },
});
