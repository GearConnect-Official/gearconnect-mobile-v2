import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { radius } from './radius';
import { borderWidth, sizing } from './sizing';
import { spacing } from './spacing';
import { textStyles } from './typography';

/** Hauteur du panneau du bas replié (événement sélectionné). */
export const SHEET_COLLAPSED = 220;

/** Hauteur d'un bouton carré de la carte (cible tactile minimale). */
export const CONTROL_SIZE = 44;
/** Marge intérieure horizontale des champs et filtres de la carte. */
const FIELD_PADDING = 12;

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  mapArea: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCount: {
    ...textStyles.mono,
    color: colors.textSecondary,
  },

  // Recherche et filtres rapides, posés sur la carte
  overlay: {
    position: 'absolute',
    top: spacing.md,
    left: 0,
    right: 0,
    gap: spacing.sm,
  },
  searchRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  search: {
    flex: 1,
    height: CONTROL_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: FIELD_PADDING,
    backgroundColor: colors.surface1,
    borderWidth: borderWidth.thin,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  searchInput: {
    flex: 1,
    ...textStyles.body,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
  control: {
    width: CONTROL_SIZE,
    height: CONTROL_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface1,
    borderWidth: borderWidth.thin,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  controlActive: {
    backgroundColor: colors.surface2,
    borderColor: colors.borderStrong,
  },
  chips: {
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  chip: {
    height: sizing.compact,
    justifyContent: 'center',
    paddingHorizontal: FIELD_PADDING,
    backgroundColor: colors.surface1,
    borderWidth: borderWidth.thin,
    borderColor: colors.border,
    borderRadius: radius.sm,
  },
  chipActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  chipText: {
    ...textStyles.label,
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: colors.onAccent,
  },
  // Liste affichée à la place de la carte (MarkerList)
  markerList: {
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    // Le dernier événement passe au-dessus du bouton « Créer un événement ».
    paddingBottom: CONTROL_SIZE * 2 + spacing.xl,
  },
  recenter: {
    position: 'absolute',
    right: spacing.md,
  },

  // Panneau du bas
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface1,
    borderTopWidth: borderWidth.thin,
    borderColor: colors.border,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    overflow: 'hidden',
  },
  grab: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  handle: {
    alignSelf: 'center',
    width: sizing.handleWidth,
    height: sizing.handleHeight,
    borderRadius: radius.sm,
    backgroundColor: colors.borderStrong,
  },
  sheetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetLabel: {
    ...textStyles.label,
    color: colors.textSecondary,
  },
  distance: {
    ...textStyles.mono,
    color: colors.textSecondary,
  },
  distanceActive: {
    color: colors.textPrimary,
  },
  cardOnSheet: {
    backgroundColor: colors.background,
  },
  link: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: sizing.compact,
    marginTop: spacing.xs,
  },
  linkText: {
    ...textStyles.label,
    color: colors.textSecondary,
  },

  // Liste dépliée « À proximité »
  listTitle: {
    ...textStyles.title,
    color: colors.textPrimary,
  },
  listCount: {
    ...textStyles.statSmall,
    color: colors.textSecondary,
  },
  sort: {
    flexDirection: 'row',
    borderWidth: borderWidth.thin,
    borderColor: colors.border,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  sortButton: {
    height: sizing.compact,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  sortButtonActive: {
    backgroundColor: colors.textPrimary,
  },
  sortText: {
    ...textStyles.micro,
    color: colors.textSecondary,
  },
  sortTextActive: {
    color: colors.background,
  },
  list: {
    flex: 1,
    marginHorizontal: -spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: FIELD_PADDING,
    paddingHorizontal: spacing.md,
    borderBottomWidth: borderWidth.thin,
    borderBottomColor: colors.border,
  },
  rowSelected: {
    backgroundColor: colors.surface2,
  },
  rowInfo: {
    flex: 1,
    gap: spacing.xxs,
  },
  rowTitle: {
    ...textStyles.titleSmall,
    color: colors.textPrimary,
  },
  rowSub: {
    ...textStyles.caption,
    color: colors.textSecondary,
  },
  pager: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
});
