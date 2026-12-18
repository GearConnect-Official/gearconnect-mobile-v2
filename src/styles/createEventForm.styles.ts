import { StyleSheet } from 'react-native';
import { palette } from './colors';
import { radius } from './sizes';
import { spacing } from './spacing';
import { typography } from './typography';

const MULTILINE_MIN_HEIGHT = 96;
const MAP_HEIGHT = 200;

export const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: palette.white,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: palette.gray200,
  },
  headerTitle: {
    fontSize: typography.subtitle.fontSize,
    fontWeight: typography.subtitle.fontWeight,
    color: palette.black,
  },
  container: {
    flex: 1,
    backgroundColor: palette.gray100,
    padding: spacing.xl,
  },
  input: {
    borderWidth: 1,
    borderColor: palette.gray200,
    borderRadius: radius.sm,
    padding: spacing.md,
    fontSize: typography.body.fontSize,
    color: palette.gray900,
    backgroundColor: palette.white,
    marginBottom: spacing.md,
    marginTop: spacing.md,
  },
  button: {
    backgroundColor: palette.primary,
    borderRadius: radius.sm,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: typography.label.fontSize,
    fontWeight: typography.label.fontWeight,
    color: palette.white,
  },
  buttonSubmit: {
    backgroundColor: palette.primary,
    borderRadius: radius.sm,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  errorBanner: {
    color: palette.error,
    fontSize: typography.body.fontSize,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    backgroundColor: palette.white,
  },
  sectionTitle: {
    fontSize: typography.label.fontSize,
    fontWeight: typography.label.fontWeight,
    color: palette.gray900,
    marginTop: spacing.lg,
  },
  required: {
    color: palette.error,
  },
  inputMultiline: {
    minHeight: MULTILINE_MIN_HEIGHT,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  hint: {
    marginTop: spacing.md,
    fontSize: typography.body.fontSize,
    color: palette.gray500,
  },
  inlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  inlineInput: {
    flex: 1,
  },
  chip: {
    borderWidth: 1,
    borderColor: palette.gray200,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: palette.white,
  },
  chipSelected: {
    borderColor: palette.primary,
  },
  chipText: {
    fontSize: typography.body.fontSize,
    color: palette.gray900,
  },
  listItem: {
    paddingVertical: spacing.sm,
    color: palette.gray900,
    fontSize: typography.body.fontSize,
  },
  map: {
    height: MAP_HEIGHT,
    borderRadius: radius.sm,
    marginVertical: spacing.md,
  },
});

export const placeholderColor = palette.gray500;
