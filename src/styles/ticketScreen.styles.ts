import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { radius } from './radius';
import { borderWidth, opacity, sizing } from './sizing';
import { spacing } from './spacing';
import { textStyles } from './typography';

/** Hauteur max du champ de réponse avant qu'il ne défile. */
const COMPOSER_MAX_HEIGHT = 120;

export const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  centerText: {
    textAlign: 'center',
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderBottomWidth: borderWidth.thin,
    borderBottomColor: colors.border,
  },
  messages: {
    gap: spacing.md,
    padding: spacing.md,
  },
  // Message (TicketMessageBubble)
  bubble: {
    maxWidth: '85%',
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.lg,
  },
  mine: {
    alignSelf: 'flex-end',
    backgroundColor: colors.surface2,
  },
  theirs: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surface1,
    borderLeftWidth: borderWidth.thick,
    borderLeftColor: colors.accent,
  },
  bubbleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  // Champ de réponse
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    padding: spacing.sm,
    borderTopWidth: borderWidth.thin,
    borderTopColor: colors.border,
  },
  input: {
    flex: 1,
    minHeight: sizing.touchTarget,
    maxHeight: COMPOSER_MAX_HEIGHT,
    fontFamily: textStyles.body.fontFamily,
    fontSize: textStyles.body.fontSize,
    color: colors.textPrimary,
    backgroundColor: colors.surface1,
    borderWidth: borderWidth.thin,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  send: {
    width: sizing.touchTarget,
    height: sizing.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendDisabled: {
    opacity: opacity.disabled,
  },
  closed: {
    alignItems: 'center',
    padding: spacing.md,
    borderTopWidth: borderWidth.thin,
    borderTopColor: colors.border,
  },
});
