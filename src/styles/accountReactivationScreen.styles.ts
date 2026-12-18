import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { spacing } from './spacing';

export const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  brand: {
    marginBottom: spacing.md,
  },
});
