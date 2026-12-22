import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { spacing } from './spacing';
import { textStyles } from './typography';

export const styles = StyleSheet.create({
  input: {
    ...textStyles.body,
    color: colors.textPrimary,
    minHeight: 80,
    padding: spacing.md,
    textAlignVertical: 'top',
  },
});
