import { StyleSheet } from 'react-native';
import { palette } from './colors';
import { radius } from './sizes';

const ICON_BUTTON_SIZE = 40;

export const styles = StyleSheet.create({
  button: {
    width: ICON_BUTTON_SIZE,
    height: ICON_BUTTON_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: palette.gray200,
    borderRadius: radius.md,
    backgroundColor: palette.white,
  },
  buttonHighlighted: {
    borderColor: palette.primary,
    backgroundColor: palette.primary,
  },
});
