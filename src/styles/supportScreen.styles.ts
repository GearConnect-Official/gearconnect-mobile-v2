import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { borderWidth, sizing } from './sizing';
import { spacing } from './spacing';

export const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  centerText: {
    maxWidth: sizing.maxContentWidth,
    textAlign: 'center',
  },
  list: {
    flexGrow: 1,
  },
  footer: {
    padding: spacing.md,
    borderTopWidth: borderWidth.thin,
    borderTopColor: colors.border,
  },
  // Ligne d'un ticket (TicketRow)
  row: {
    gap: spacing.xs,
    padding: spacing.md,
    borderBottomWidth: borderWidth.thin,
    borderBottomColor: colors.border,
  },
  rowPressed: {
    backgroundColor: colors.surface1,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  rowTitle: {
    flex: 1,
  },
});
