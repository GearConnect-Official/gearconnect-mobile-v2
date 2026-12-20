import { StyleSheet } from 'react-native';
import { palette } from './colors';
import { avatarSize, radius } from './sizes';
import { spacing } from './spacing';
import { typography } from './typography';

const MAP_HEIGHT = 160;

export const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: palette.white,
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
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  content: {
    padding: spacing.md,
  },
  loader: {
    marginTop: spacing.lg,
  },
  title: {
    fontSize: typography.title.fontSize,
    fontWeight: typography.title.fontWeight,
    color: palette.gray900,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  participants: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.body.fontWeight,
    color: palette.gray500,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  finished: {
    fontSize: typography.label.fontSize,
    fontWeight: typography.label.fontWeight,
    color: palette.primary,
    marginBottom: spacing.sm,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  body: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.body.fontWeight,
    color: palette.gray900,
  },
  linkText: {
    color: palette.primary,
  },
  section: {
    marginTop: spacing.md,
    gap: spacing.xs,
  },
  sectionTitle: {
    fontSize: typography.label.fontSize,
    fontWeight: typography.label.fontWeight,
    color: palette.gray500,
    textTransform: 'uppercase',
  },
  map: {
    height: MAP_HEIGHT,
    borderRadius: radius.sm,
    marginTop: spacing.sm,
  },
  personRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  personName: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.label.fontWeight,
    color: palette.gray900,
  },
  avatar: {
    width: avatarSize.md,
    height: avatarSize.md,
    borderRadius: radius.full,
  },
  avatarFallback: {
    backgroundColor: palette.gray200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    fontSize: typography.body.fontSize,
    color: palette.gray900,
    backgroundColor: palette.gray200,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    overflow: 'hidden',
  },
  productRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  linkBtn: {
    marginTop: spacing.lg,
    borderWidth: 1,
    borderColor: palette.primary,
    borderRadius: radius.sm,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  linkBtnText: {
    fontSize: typography.label.fontSize,
    fontWeight: typography.label.fontWeight,
    color: palette.primary,
  },
  message: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.body.fontWeight,
    color: palette.gray500,
    marginTop: spacing.md,
  },
  joinBtn: {
    backgroundColor: palette.primary,
    borderRadius: radius.sm,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  joinBtnDisabled: {
    backgroundColor: palette.gray200,
  },
  joinBtnText: {
    fontSize: typography.label.fontSize,
    fontWeight: typography.label.fontWeight,
    color: palette.white,
  },
});
