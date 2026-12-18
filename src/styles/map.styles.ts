import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { radius } from './radius';
import { spacing } from './spacing';
import { fonts, textStyles } from './typography';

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
    fontSize: 11,
    lineHeight: 14,
    fontFamily: fonts.JetBrainsMono.monoRegular,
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
    borderWidth: 1,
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
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  controlActive: {
    backgroundColor: colors.surface2,
    borderColor: colors.borderStrong,
  },
  controlDisabled: {
    opacity: 0.4,
  },
  chips: {
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  chip: {
    height: 32,
    justifyContent: 'center',
    paddingHorizontal: FIELD_PADDING,
    backgroundColor: colors.surface1,
    borderWidth: 1,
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
    borderTopWidth: 1,
    borderColor: colors.border,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    overflow: 'hidden',
  },
  grab: {
    paddingTop: 6,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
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
    fontSize: 12,
    lineHeight: 16,
    fontFamily: fonts.JetBrainsMono.monoMedium,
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
    gap: 6,
    minHeight: 32,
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
    fontSize: 14,
    fontFamily: fonts.JetBrainsMono.monoMedium,
    color: colors.textSecondary,
  },
  sort: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  sortButton: {
    height: 32,
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  sortButtonActive: {
    backgroundColor: colors.textPrimary,
  },
  sortText: {
    ...textStyles.label,
    fontSize: 11,
    letterSpacing: 1.5,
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
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowSelected: {
    backgroundColor: colors.surface2,
  },
  rowInfo: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontSize: 17,
    lineHeight: 20,
    fontFamily: fonts.BarlowCondensed.displayBold,
    textTransform: 'uppercase',
    color: colors.textPrimary,
  },
  rowSub: {
    ...textStyles.caption,
    color: colors.textSecondary,
  },
});
