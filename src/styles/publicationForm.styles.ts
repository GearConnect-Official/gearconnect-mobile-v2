import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { borderWidth } from './sizing';

export const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  divider: {
    height: borderWidth.thin,
    backgroundColor: colors.border,
  },
});
