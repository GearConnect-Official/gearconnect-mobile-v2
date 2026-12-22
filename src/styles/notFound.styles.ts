import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { sizing } from './sizing';
import { spacing } from './spacing';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.background,
  },
  content: {
    width: '100%',
    maxWidth: sizing.maxContentWidth,
    gap: spacing.md,
  },
});
