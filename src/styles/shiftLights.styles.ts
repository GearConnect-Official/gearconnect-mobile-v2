import { StyleSheet } from 'react-native';
import { colors } from '@/styles/colors';
import { radius } from '@/styles/radius';
import { spacing } from '@/styles/spacing';

export const shiftLightsStyles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.xs },
  light: { flex: 1, height: 4, borderRadius: radius.sm, backgroundColor: colors.surface2 },
});
