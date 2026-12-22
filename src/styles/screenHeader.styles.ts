import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { borderWidth, sizing } from './sizing';
import { spacing } from './spacing';

/** Zone tactile des boutons de l'en-tête (retour, action à droite). */
const SIDE = sizing.touchTarget;

export const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.sm,
    height: spacing.header,
    borderBottomWidth: borderWidth.thin,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
  },
  side: {
    width: SIDE,
    height: SIDE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // S'élargit pour un libellé (« Suivant », « Partager »), qui passait sinon sur deux lignes.
  right: {
    width: 'auto',
    minWidth: SIDE,
  },
  title: {
    flex: 1,
    textAlign: 'center',
  },
});
