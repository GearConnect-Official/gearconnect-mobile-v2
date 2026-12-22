import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { spacing } from './spacing';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  list: {
    paddingVertical: spacing.md,
  },
});
