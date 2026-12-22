import { Feather } from '@expo/vector-icons';
import { Pressable } from 'react-native';
import Text from '@/components/ui/Text';
import { styles } from '@/styles/actionButton.styles';
import { colors } from '@/styles/colors';
import { hitSlop } from '@/styles/sizing';

interface Props {
  liked: boolean;
  count: number;
  onPress: () => void;
  size?: number;
}

/** Bouton like générique : drapeau (comme sur les posts) + compteur. Ne sait rien de l'entité likée. */
export default function LikeButton({ liked, count, onPress, size = 20 }: Props) {
  return (
    <Pressable
      style={styles.button}
      onPress={onPress}
      hitSlop={hitSlop.sm}
      accessibilityRole="button"
      accessibilityState={{ selected: liked }}
      accessibilityLabel={liked ? 'Retirer le like' : 'Liker'}
    >
      <Feather name="flag" size={size} color={liked ? colors.accent : colors.textSecondary} />
      {count > 0 && (
        <Text variant="mono" color={liked ? 'accent' : 'textSecondary'}>
          {count}
        </Text>
      )}
    </Pressable>
  );
}
