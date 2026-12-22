import { ActivityIndicator, Pressable } from 'react-native';
import { ScreenHeader, Text } from '@/components/ui';
import { colors } from '@/styles/colors';
import { styles } from '@/styles/header.styles';
import { hitSlop } from '@/styles/sizing';

interface Props {
  title: string;
  leftIcon: 'close' | 'back';
  onLeft: () => void;
  rightLabel: string;
  onRight: () => void;
  rightDisabled?: boolean;
  rightLoading?: boolean;
}

/** Barre supérieure contextuelle de l'écran de création : fermer/retour, titre, étape suivante. */
export default function Header({
  title,
  leftIcon,
  onLeft,
  rightLabel,
  onRight,
  rightDisabled,
  rightLoading,
}: Props) {
  return (
    <ScreenHeader
      title={title}
      backIcon={leftIcon}
      onBack={onLeft}
      right={
        <Pressable
          style={[styles.action, rightDisabled && styles.disabled]}
          onPress={onRight}
          disabled={rightDisabled || rightLoading}
          hitSlop={hitSlop.md}
          accessibilityRole="button"
        >
          {rightLoading ? (
            <ActivityIndicator color={colors.accent} />
          ) : (
            <Text variant="micro" color="accent">
              {rightLabel}
            </Text>
          )}
        </Pressable>
      }
    />
  );
}
