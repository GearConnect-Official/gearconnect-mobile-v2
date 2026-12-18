import { StyleSheet } from 'react-native';
import { spacing } from './spacing';

/** Hauteur mini du champ description (environ 4 lignes). */
const DESCRIPTION_MIN_HEIGHT = 88;

export const styles = StyleSheet.create({
  avatarPicker: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  description: {
    minHeight: DESCRIPTION_MIN_HEIGHT,
    textAlignVertical: 'top',
  },
});
