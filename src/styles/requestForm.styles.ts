import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { radius } from './radius';
import { borderWidth, sizing } from './sizing';
import { spacing } from './spacing';

/** Hauteur mini d'un champ de texte long (présentation, message, précisions). */
const MULTILINE_MIN_HEIGHT = 140;

/** Écrans qui envoient une demande aux admins : certification, ticket de support, signalement. */
export const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    gap: spacing.lg,
    padding: spacing.md,
  },
  intro: {
    gap: spacing.sm,
  },
  field: {
    gap: spacing.sm,
  },
  multiline: {
    minHeight: MULTILINE_MIN_HEIGHT,
    textAlignVertical: 'top',
  },
  // Message centré à la place du formulaire (chargement, erreur, demande déjà traitée)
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
  // Encadré : rappel ou contenu déjà envoyé
  notice: {
    alignSelf: 'stretch',
    padding: spacing.md,
    borderLeftWidth: borderWidth.thick,
    borderLeftColor: colors.borderStrong,
    borderRadius: radius.md,
    backgroundColor: colors.surface1,
  },
  noticeWarning: {
    borderLeftColor: colors.warning,
  },
});
