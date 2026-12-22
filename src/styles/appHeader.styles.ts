import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { borderWidth } from './sizing';
import { spacing } from './spacing';

export const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    height: spacing.header,
    borderBottomWidth: borderWidth.thin,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
  },
});
