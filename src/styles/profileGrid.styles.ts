import { Dimensions, StyleSheet } from 'react-native';
import { colors } from './colors';
import { spacing } from './spacing';

const COLUMNS = 3;
const GAP = spacing.xxs;
// Chaque vignette porte un marginRight de GAP, d'où GAP * COLUMNS à retrancher.
const TILE_SIZE = (Dimensions.get('window').width - GAP * COLUMNS) / COLUMNS;

export const styles = StyleSheet.create({
  tile: {
    width: TILE_SIZE,
    height: TILE_SIZE,
    marginBottom: GAP,
    marginRight: GAP,
  },
  tileImage: {
    flex: 1,
    backgroundColor: colors.surface1,
  },
  tileFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface2,
  },
  multiBadge: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl,
  },
  footer: {
    paddingVertical: spacing.md,
  },
});
