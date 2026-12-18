import { DarkTheme, type Theme } from 'expo-router';
import { colors } from './colors';

/** Thème de navigation carbone : fond des transitions et des écrans du Stack (l'app est sombre uniquement). */
export const navigationTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.accent,
    background: colors.background,
    card: colors.background,
    text: colors.textPrimary,
    border: colors.border,
    notification: colors.accent,
  },
};
