import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { spacing } from './spacing';

/** Zone tactile des boutons de l'en-tête (retour, action à droite). */
const SIDE = 44;

export const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.sm,
    height: spacing.header,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
  },
  side: {
    width: SIDE,
    height: SIDE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    textAlign: 'center',
  },
});
