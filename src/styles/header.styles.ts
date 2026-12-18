import { StyleSheet } from 'react-native';
import { opacity } from './sizing';
import { spacing } from './spacing';

export const styles = StyleSheet.create({
  action: {
    paddingHorizontal: spacing.xs,
  },
  disabled: {
    opacity: opacity.disabled,
  },
});
