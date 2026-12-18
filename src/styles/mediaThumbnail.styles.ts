import { StyleSheet } from 'react-native';
import { palette } from './colors';
import { radius } from './sizes';

const THUMB_SIZE = 72;

export const styles = StyleSheet.create({
  wrapper: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    backgroundColor: palette.gray200,
  },
  remove: {
    position: 'absolute',
    top: 2,
    right: 2,
    borderRadius: radius.full,
    backgroundColor: palette.gray900,
    padding: 2,
  },
});
